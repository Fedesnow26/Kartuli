# Kartuli — ქართული

Kartuli is a text-first Georgian learning PWA for people who can read Mkhedruli and want to practise real conversations. Start the A1 course right away or try the optional placement and alphabet activities.

The MVP includes 10 lessons, 20 reading passages, 10 branching conversations, 300 imported vocabulary records, vocabulary and contextual review, grammar and speaking practice, and local progress backups. New Georgian teaching material awaits native-speaker review. [Curriculum](CURRICULUM.md) · [Source audit](CONTENT_VALIDATION.md)

## Run locally

Use Node 24 and Python 3 for the optional source audit.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. For install and offline testing, use the production build.

```sh
npm run build
npm run preview
```

Wait for **Offline ready** in the production app before disconnecting. The app uses IndexedDB when available, stores recordings in the speaking tab only, and needs no hosted database, account, or API key. Back up your progress in Settings before clearing site data or moving to a different browser or origin.

## Verify

```sh
python3 scripts/import-content.py --check
npm test
npm run test:e2e
```

The browser suite uses Chromium. It can use the installed system binary or a Playwright Chromium installation. See [QA report](QA_REPORT.md) for what was exercised and [source data](source-data/README.md) for rebuilding the vocabulary bundle.

## Project references

[Product specification](PRODUCT_SPEC.md) · [Design system](DESIGN_SYSTEM.md) · [Roadmap](ROADMAP.md) · [Learning methodology](LEARNING_METHODOLOGY.md) · [Architecture](ARCHITECTURE.md) · [Data schema](DATA_SCHEMA.md) · [Frontend plan](FRONTEND_PLAN.md) · [Deployment](DEPLOYMENT.md)
