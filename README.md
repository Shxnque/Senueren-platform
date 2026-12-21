# Senueren

Frontend for [senueren.co.za](https://senueren.co.za).

## Stack

- React
- Tailwind CSS

## Local development

```bash
cd frontend
yarn install
yarn start
```

## Build

```bash
cd frontend
yarn build
```

Output is written to `frontend/build/`.

## Prerender regression checks

Before publishing, run `python3 -m unittest discover -s tests -p 'test_prerender_security.py' -v`
from the repository root (Python standard library and Node 20+). The tests invoke the real
prerender against synthetic API responses and temporary build directories; they never
send hostile data to the live API. GitHub Pages CI runs this gate before the production build.

`frontend/scripts/prerender.mjs` accepts a bounded engine version label, escapes HTML text,
and serializes inline script/JSON-LD data without HTML script terminators. Failed probes
remain degraded, unavailable or undetermined rather than inventing a healthy version.

## License

All rights reserved.
