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

While the Channels page is open, the fake API changes a channel every 10 seconds. Control it from the browser console:

```js
fakeEvents.pause()
fakeEvents.play() // every 10 seconds
fakeEvents.play(2) // every 2 seconds
fakeEvents.checkChannel('Night Desk Radio', 'live', 'Broadcast title') // or 'notLive', 'unknown'
fakeEvents.startRecording('Night Desk Radio', 'Broadcast title')
fakeEvents.endRecording('Night Desk Radio')
fakeEvents.stopChannel('Night Desk Radio', 'planChanged') // or 'hoursRanOut', 'trialEnded', 'planEnded'
```

Reloading the page resets every channel.

## Contributing

Run `npm run checks` before opening a pull request. CI runs the same checks on every pull request into `main`.

[AGENTS.md](AGENTS.md) describes the code structure and conventions, task tracking, and Git workflow.
