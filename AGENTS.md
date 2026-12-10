# LiveCatch

LiveCatch records live broadcasts: users add a channel by URL and turn listening on, the app records each of its broadcasts automatically, and users watch or download the recordings later.

This repository holds only the user app, a React + TypeScript SPA built with Vite. The back end, admin console, and landing pages are out of scope.

## Task Tracking

Work is tracked on Trello, with one board and one design canvas per sprint.

| Sprint | Board                                                                                        | Canvas                                                                            |
| ------ | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `S0`   | [Phase 0 - Concept/Requirements](https://trello.com/b/AWtmVjbe/phase-0-concept-requirements) | N/A                                                                               |
| `S1`   | [Sprint 1 - App Shell](https://trello.com/b/4mU9eMMY/sprint-1-app-shell)                     | [LiveCatch Shell Layout](https://claude.ai/artifact/JaDArZNkSaYorXak31SKQb)       |
| `S2`   | [Sprint 2 - Channels](https://trello.com/b/lNKyrJkq/sprint-2-channels)                       | [LiveCatch Channels artboards](https://claude.ai/artifact/Gqe9siuuEATWK1cPq7xhmj) |

- **Lists:** Backlog → Queued → In Progress → In Review → Closed.
- **Access:** agents can read, edit and move cards, including comments and labels. Never create or delete a card.

## Code Structure

`src/` has three layers: shared code, then features, then the app. Imports flow only in that direction. Create a folder when you have a file to put in it.

### App

| Folder        | Holds                                                                                 |
| ------------- | ------------------------------------------------------------------------------------- |
| `app/`        | The app's entry, providers and router                                                 |
| `app/routes/` | One route module per URL, named after it, such as `channels.tsx`. Features meet here. |
| `app/menus/`  | Top-bar menus that no feature owns yet, passed to the layout as slot props            |

### Features

Each feature is a small app: everything about one area, such as Channels, sits in `features/<feature>/`. Deleting a feature breaks only the routes that use it. A feature gets only the folders below that it needs.

| Folder        | Holds                                                                                 |
| ------------- | ------------------------------------------------------------------------------------- |
| `api/`        | One file per request, holding its fetcher, query options and hook                     |
| `assets/`     | Images and other static files only this feature uses                                  |
| `components/` | Components only this feature uses                                                     |
| `hooks/`      | Hooks only this feature uses                                                          |
| `stores/`     | Client state only this feature uses, such as Channels' `upgrade-dialog.ts`            |
| `types/`      | Types only this feature uses. The API's response types stay in shared `types/api.ts`. |
| `utils/`      | Logic without React                                                                   |

### Shared

Code that isn't about any one feature.

| Folder           | Holds                                                                                                                                                       |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `assets/`        | Static files the whole app uses                                                                                                                             |
| `components/`    | Shared components: `ui/` from shadcn, plus `layouts/`, `errors/` and `seo/`                                                                                 |
| `config/`        | `env.ts`, parsed from `.env`, and the route paths in `paths.ts`                                                                                             |
| `hooks/`         | Shared hooks                                                                                                                                                |
| `lib/`           | Preconfigured libraries, such as the API client and query defaults, and server data the shell shows on every screen, such as plan usage                     |
| `stores/`        | Client state the whole app uses                                                                                                                             |
| `testing/`       | Test helpers and Vitest's setup file                                                                                                                        |
| `testing/mocks/` | The fake API: MSW handlers over an in-memory `db`. It answers `/api` in dev, on Pages and in tests, and stays for tests and demos once the real API exists. |
| `types/`         | Shared types, such as the API's response types in `types/api.ts`                                                                                            |
| `utils/`         | Shared logic without React                                                                                                                                  |

### Rules

- **Imports:** a feature imports shared code and its own files, never `app/` or another feature. Shared code imports neither. Import across folders with `@/`, and siblings with `./`. `npm run lint` enforces these zones, and each new feature needs its own zone in `.oxlintrc.json`, like `src/features/channels/**`.
- **Requests:** name a request for one item `getX` and for many `getXList`, as in `get-channel-list.ts`. Read a query key only through the request's `…QueryOptions()`. Each mutation's `onError` shows its own toast, naming its action.
- **Loaders:** every page route that reads API data exports a `clientLoader(queryClient)`. It starts the page's queries with `queryClient.query(…).catch(noop)` and doesn't await them, so the page shows its placeholders at once.
- **Tests:** go in a `__tests__/` folder beside the code they test. A route's tests go in one file in `app/routes/__tests__/` and render it with `renderApp(url)` from `testing/test-utils.tsx`.
- **`cn`:** import it from `'cn'`. `lib/utils.ts` re-exports it only for the shadcn CLI.

## Code Conventions

- **Exports:** use named exports only, never `export default`, except where a tool requires one, such as `vite.config.ts`.
- **Components:** extract a component instead of writing a render function. When props pile up, split the component or pass children and slots. A helper component used by one file stays in that file.
- **Third-party UI:** prefer wrapping a library's component in `components/ui/` and using the wrapper, so swapping the library touches one file. The router's `Link`, `lucide-react` icons and `sonner`'s `toast` are imported directly.

## Code Comments

Comment only what the code can't say, such as a reason, a constraint, or surprising library or browser behavior. When code needs a comment to say what it does, rename or rewrite it instead.

- **Concise:** keep comments brief and focused on intent, usually one short sentence. Say each reason once, where the code decides it.
- **Doc comments:** use `/** */` for what a caller needs beyond the name and type, and `//` for implementation notes. Skip JSDoc types and `@param` or `@returns` lines that restate the signature.
- **Plans:** describe what the code does now. For unfinished work, name the card that adds it, such as `Does nothing yet: S2-3 adds start and stop listening.` Write no `TODO`, `FIXME` or `XXX`.
- **Suppressions:** cover one line, name the rule and give a reason. Never suppress `react/rules-of-hooks` or `react/exhaustive-deps`.
- **Generated code:** leave the comments in `src/components/ui` as shadcn generated them.

## Checks

- **Before reporting work ready or pushing,** run `npm run checks`. It runs the same steps as CI on every PR: format, lint, types, tests and the build.
- **Tests:** keep them small, and spend them on non-trivial logic and edge cases, such as a failed load or a refused start. Behaviour a reader can confirm at a glance needs no test.
- **Pre-commit hook:** each commit runs lefthook, which fixes lint and formatting in the staged files and stages the fixes.

## Git Workflow

`main` is the only long-lived branch and must stay releasable.

1. Do each card in its own `<type>/<slug>` branch from `main`, such as `feat/add-channel`. Small side changes can ride along as their own commits.
2. When the work is done, ask the user to review it. Repeat for each round of revisions.
3. When the user approves, commit anything left, push the branch and open a PR into `main`.
4. Never merge the PR yourself. The user squash merges it and deletes the remote branch on GitHub.
5. When the user confirms the PR is done, switch to `main`, pull it, and delete the local branch.

Commit messages:

```text
<type>[(<scope>)]: <short description>
```

- Keep the subject to one lowercase line, ideally 50 characters or fewer.
- Branch and commit types come from the same list: `build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`, `revert`, `style` and `test`.
- Scope is the feature or `src/` folder changed, such as `channels` or `testing`. Omit it if several.
- Add no body or footer except a `Co-Authored-By:` trailer, separated from the subject by a blank line.

Releases happen only when the user asks:

- **Release:** tag `main` with a version, such as `v0.3.0`.
- **Hotfix an old release:** fix on `main`, cherry-pick the fix into a release branch cut from the release's tag, such as `release/v0.3.x`, and tag the next patch, such as `v0.3.1`.
