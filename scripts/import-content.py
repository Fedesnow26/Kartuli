#!/usr/bin/env python3
"""Verify and convert the supplied Kartuli content archive using the Python standard library."""

import argparse
import csv
import hashlib
import io
import json
import re
import sys
from pathlib import Path
from tempfile import NamedTemporaryFile
from zipfile import BadZipFile, ZipFile


ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIRECTORY = ROOT / "source-data" / "originals"
SOURCE_ID = "georgian-learning-all-v1"
ARCHIVE_NAME = "georgian_learning_all.zip"
ORIGINAL_ARCHIVE_HASH = "0c0bb5e1bc8b130fd68792ee75bfbf3758cf00552f42eb89a88471641af51c86"
ROADMAP_FILE = "georgian_cefr_plan.md"
VOCABULARY_FILES = {
    "adjective": "georgian_vocab/georgian_top100_adjectives.csv",
    "noun": "georgian_vocab/georgian_top100_nouns.csv",
    "verb": "georgian_vocab/georgian_top100_verbs.csv",
}
SOURCE_HASHES = {
    ROADMAP_FILE: "86ea41939d7c985a4ceab9916ecc2b3dc6624459c6d36589e3ae1e4785933c0c",
    VOCABULARY_FILES["adjective"]: "a02e2a50136594ff4be87d0d3dd5decac315300eaeff0faf774f267826da5f50",
    VOCABULARY_FILES["noun"]: "714e9539ba1e306bb5e86ff97957d02c8606563d32bd33ee037bd721a6818e1b",
    VOCABULARY_FILES["verb"]: "8257f1ed791c16f9d40be448f3a1801d496948ed79729378708d5de300032d22",
}
CSV_COLUMNS = ["word", "translation", "example_sentence", "part_of_speech"]
HEADWORD = re.compile(r"([ა-ჰ]+(?: [ა-ჰ]+)*) \(([^()]+)\)")
GEORGIAN = re.compile("[ა-ჰ]")
TRANSLITERATION = dict(
    zip(
        "აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ",
        "a b g d e v z t i kʼ l m n o pʼ zh r s tʼ u p k gh qʼ sh ch ts dz tsʼ chʼ kh j h".split(),
    )
)
EDITORIAL_NOTES = {
    ("noun", "ტანსაცმელი"): "The app transliteration includes the ejective marker for ტ.",
    ("adjective", "თბილი"): "The example uses a related weather predicate, თბილა.",
    ("adjective", "გრილი"): "The example uses a related weather predicate, გრილა.",
    ("adjective", "სულელი"): "The example's use with იდეა is awaiting a register and collocation review.",
    ("adjective", "მარტო"): "The example uses მარტო adverbially. The source labels the headword an adjective.",
    ("verb", "შესვლა"): "The example uses შემოსვლა for entering toward the speaker.",
    ("verb", "პასუხის გაცემა"): "The example uses the related verb ვპასუხობ.",
    ("verb", "გაგება"): "The example uses the alternative expression არ მესმის.",
}


def read_sources(archive_path):
    if archive_path is None:
        return {name: (SOURCE_DIRECTORY / name).read_bytes() for name in SOURCE_HASHES}

    if archive_path.stat().st_size > 1_000_000:
        raise ValueError(f"{archive_path}: compressed archive is too large")
    with ZipFile(archive_path) as archive:
        entries = archive.infolist()
        if len(entries) != len(SOURCE_HASHES) or {entry.filename for entry in entries} != set(SOURCE_HASHES):
            raise ValueError(f"{archive_path}: unexpected, duplicate, or missing archive members")
        if any(entry.file_size > 1_000_000 for entry in entries):
            raise ValueError(f"{archive_path}: archive member is too large")
        return {entry.filename: archive.read(entry) for entry in entries}


def decode_sources(sources):
    decoded = {}
    for name, body in sources.items():
        if hashlib.sha256(body).hexdigest() != SOURCE_HASHES[name]:
            raise ValueError(f"{name}: source revision differs from {SOURCE_ID}")
        decoded[name] = body.decode("utf-8-sig")
    return decoded


def provenance(file, **locator):
    return {"kind": "provided", "sourceId": SOURCE_ID, "file": file, **locator}


def convert_vocabulary(sources):
    entries = []
    for part_of_speech, file in VOCABULARY_FILES.items():
        reader = csv.DictReader(io.StringIO(sources[file], newline=""), strict=True)
        if reader.fieldnames != CSV_COLUMNS:
            raise ValueError(f"{file}: expected columns {', '.join(CSV_COLUMNS)}")

        seen_headwords = set()
        for number, row in enumerate(reader, 1):
            location = f"{file}, record {number}"
            if list(row) != CSV_COLUMNS or not all(cell and cell.strip() for cell in row.values()):
                raise ValueError(f"{location}: invalid record width or empty field")
            if row["part_of_speech"] != part_of_speech:
                raise ValueError(f"{location}: unexpected part of speech")

            headword = HEADWORD.fullmatch(row["word"])
            if headword is None:
                raise ValueError(f"{location}: expected Georgian headword and parenthesized transliteration")
            georgian, source_transliteration = headword.groups()
            if georgian in seen_headwords:
                raise ValueError(f"{location}: repeated Georgian headword within source file")
            seen_headwords.add(georgian)

            example_georgian, separator, example_english = row["example_sentence"].partition(" — ")
            if not (separator and GEORGIAN.search(example_georgian) and re.search("[A-Za-z]", example_english)):
                raise ValueError(f"{location}: expected an em dash between Georgian and English example text")

            transliteration = "".join(TRANSLITERATION.get(letter, letter) for letter in georgian)
            editorial_note = EDITORIAL_NOTES.get((part_of_speech, georgian))
            if transliteration != source_transliteration.replace("'", "ʼ") and editorial_note is None:
                raise ValueError(f"{location}: transliteration differs from the display mapping and needs review")

            entry = {
                "id": f"source-{part_of_speech}-{number:03}",
                "georgian": georgian,
                "transliteration": transliteration,
                "english": row["translation"],
                "pos": part_of_speech,
                "exampleGeorgian": example_georgian,
                "exampleEnglish": example_english,
                "provenance": provenance(file, record=number, source=row),
                "verificationStatus": "needs_review" if editorial_note else "source_unreviewed",
            }
            if editorial_note:
                entry["notes"] = editorial_note
            entries.append(entry)

        if len(seen_headwords) != 100:
            raise ValueError(f"{file}: expected 100 records, found {len(seen_headwords)}")
    return entries


def table_rows(markdown, width):
    for line in markdown.splitlines():
        if line.startswith("| ") and line.endswith(" |"):
            cells = [cell.strip() for cell in line[1:-1].split("|")]
            if len(cells) == width:
                yield cells


def convert_roadmap(markdown):
    title = markdown.splitlines()[0].removeprefix("# ")
    parts = re.split(r"^## Part (\d+): (.*)$", markdown, flags=re.MULTILINE)
    if parts[1::3] != list("12345"):
        raise ValueError(f"{ROADMAP_FILE}: expected source parts 1–5")
    headings = parts[2::3]
    bodies = parts[3::3]

    months = []
    quarter = ""
    for quarter_cell, month, target, grammar, tasks in table_rows(bodies[2], 5):
        if month.isdecimal():
            quarter = quarter_cell.strip("*") or quarter
            months.append(
                dict(
                    month=int(month),
                    quarter=quarter,
                    target=target,
                    grammarMarkdown=grammar,
                    tasks=tasks,
                    provenance=provenance(ROADMAP_FILE, part=3, month=int(month)),
                )
            )

    weeks = []
    for number, theme, grammar, outcome in table_rows(bodies[3], 4):
        number = number.strip("*")
        if number.isdecimal():
            weeks.append(
                dict(
                    week=int(number),
                    theme=theme,
                    grammarMarkdown=grammar,
                    outcome=outcome,
                    provenance=provenance(ROADMAP_FILE, part=4, week=int(number)),
                )
            )

    packets = []
    packet_parts = re.split(r"^### Week (\d+): (.*)$", bodies[4], flags=re.MULTILINE)
    for number, heading, body in zip(packet_parts[1::3], packet_parts[2::3], packet_parts[3::3]):
        week = int(number)
        vocabulary = [
            {"record": int(row), "georgian": georgian, "transliteration": latin, "english": english}
            for row, georgian, latin, english in table_rows(body, 4)
            if row.isdecimal()
        ]
        examples = [
            {"record": int(match[1]), "source": match[2]}
            for match in re.finditer(r"^(\d+)\. ([ა-ჰ].+)$", body, re.MULTILINE)
        ]
        packets.append(
            dict(
                week=week,
                theme=heading,
                vocabulary=vocabulary,
                examples=examples,
                provenance=provenance(ROADMAP_FILE, part=5, week=week),
            )
        )

    if [month["month"] for month in months] != list(range(1, 13)):
        raise ValueError(f"{ROADMAP_FILE}: expected 12 month rows")
    if [week["week"] for week in weeks] != list(range(1, 14)):
        raise ValueError(f"{ROADMAP_FILE}: expected 13 week rows")
    if [packet["week"] for packet in packets] != [1, 2, 3, 4]:
        raise ValueError(f"{ROADMAP_FILE}: expected four detailed week packets")
    if [len(packet["vocabulary"]) for packet in packets] != [35] * 4 or [
        len(packet["examples"]) for packet in packets
    ] != [14, 12, 13, 14]:
        raise ValueError(f"{ROADMAP_FILE}: unexpected packet vocabulary or example counts")

    return {
        "schemaVersion": 1,
        "title": title,
        "archive": {"name": ARCHIVE_NAME, "originalSha256": ORIGINAL_ARCHIVE_HASH},
        "sourceFiles": SOURCE_HASHES,
        "provenance": provenance(ROADMAP_FILE),
        "plannedWeeks": 52,
        "sections": [{"part": index, "heading": heading} for index, heading in enumerate(headings, 1)],
        "months": months,
        "weeks": weeks,
        "packets": packets,
    }


def json_bytes(data):
    return (json.dumps(data, ensure_ascii=False, indent=2) + "\n").encode("utf-8")


def write_atomic(path, body):
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=path.parent, delete=False) as temporary:
        temporary_path = Path(temporary.name)
        try:
            temporary.write(body)
            temporary.close()
            temporary_path.replace(path)
        finally:
            temporary_path.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archive", type=Path, help="restore verbatim source files from the original archive")
    parser.add_argument("--check", action="store_true", help="compare generated and source files without writing")
    args = parser.parse_args()

    try:
        sources = read_sources(args.archive)
        decoded = decode_sources(sources)
        vocabulary = convert_vocabulary(decoded)
        roadmap = convert_roadmap(decoded[ROADMAP_FILE])
        originals = {SOURCE_DIRECTORY / name: body for name, body in sources.items()}
        outputs = {
            ROOT / "src/content/vocabulary.json": json_bytes(vocabulary),
            ROOT / "source-data/roadmap.json": json_bytes(roadmap),
        }

        if args.check:
            for path, body in (originals | outputs).items():
                if not path.is_file() or path.read_bytes() != body:
                    raise ValueError(f"{path.relative_to(ROOT)}: missing or different from generated data")
        else:
            for path, body in originals.items():
                if path.exists() and path.read_bytes() != body:
                    raise ValueError(f"{path.relative_to(ROOT)}: existing source differs; preserving the current file")
            for path, body in (originals | outputs).items():
                if not path.is_file() or path.read_bytes() != body:
                    write_atomic(path, body)

    except (OSError, ValueError, RuntimeError, BadZipFile, csv.Error) as error:
        print(f"Content import failed: {error}", file=sys.stderr)
        return 1

    print(f"Verified {len(vocabulary)} vocabulary entries and {len(roadmap['weeks'])} source week outlines.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
