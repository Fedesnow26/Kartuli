# Supplied Georgian learning materials

`originals/` preserves the four UTF-8 members of the user-supplied `georgian_learning_all.zip` byte for byte. The archive had no attached license or redistribution terms. Keep these originals and the vocabulary and roadmap derived from them within the local project pending confirmation of redistribution rights and separate approval for public release.

The importer produces two derived files.

| Output | Contents |
| --- | --- |
| `src/content/vocabulary.json` | All 300 entries with stable IDs, Georgian and English text, display transliteration, part of speech, both parts of the example, verification status, and the original source record |
| `source-data/roadmap.json` | Source section index, 12 month rows, 13 week outlines, and the vocabulary and numbered examples of four detailed week packets |

The roadmap JSON preserves source coverage. The app curriculum can use longer-range outcomes authored from the monthly outline with separate provenance. Refer to the original Markdown for the full educational text, pedagogy, and grammar tables.

## Rebuild or check the derived files

Run these commands from the repository root with Python 3.9 or later.

```sh
python3 scripts/import-content.py
python3 scripts/import-content.py --check
```

To restore the source files from the original ZIP, give the importer the archive path.

```sh
python3 scripts/import-content.py --archive /path/to/georgian_learning_all.zip
```

The importer validates exact source file hashes and refuses to replace a different original. Vocabulary IDs depend on the verified source revision and one-based record position. Keep the existing source IDs when incorporating edited content. Give additional CSV datasets their own source ID and stable entry mapping, with fields `word,translation,example_sentence,part_of_speech` or an explicit adapter that preserves the original fields. Review new sources and their rights before bundling. Keep pedagogical changes in the curated content and verification records.

See the editorial findings and review process in [CONTENT_VALIDATION.md](../CONTENT_VALIDATION.md).
