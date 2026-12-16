# LiveCatch

LiveCatch records live broadcasts. Add a channel by URL and turn listening on, and the app records each of its broadcasts automatically. Watch or download the recordings later.

This repository holds only the user app: a React + TypeScript SPA built with Vite. The back end, admin console, and landing pages are out of scope.

## Prerequisites

- Node.js 22.18 or later (see `.nvmrc`)
- npm

## Quick start

```bash
npm install
npm run dev
```

The development server runs at <http://localhost:8484>. The committed `.env` turns on the fake API, so no back end is needed.

## Contributing

Run `npm run checks` before opening a pull request. CI runs the same checks on every pull request into `main`.

[CONVENTION.md](CONVENTION.md) describes the code structure and conventions, and [AGENTS.md](AGENTS.md) the task tracking and Git workflow.
