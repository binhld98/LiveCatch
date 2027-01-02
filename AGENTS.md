# LiveCatch

LiveCatch records live broadcasts: users add a channel by URL and turn listening on, the app records each of its broadcasts automatically, and users watch or download the recordings later.

This repository holds only the user app, a React + TypeScript SPA built with Vite. The back end, admin console, and landing pages are out of scope.

When a rule doesn't fit your case, **stop and ask the user before bending it**.

## Code Structure

`src` is organized into 3 layers: App, Features and Shared.

```text
src/
  # the App: wires providers and routes, and composes features
  app/
    app.tsx         <AppProvider><AppRouter /></AppProvider>
    provider.tsx    global providers and the last-resort error boundary
    router.tsx      the route tree: pages and error boundaries
    routes/         thin page components mirroring the URL structure
      root.tsx      the app shell

  # the Features: each folder represents a business domain
  features/<name>/
    api/            feature-specific API requests and TanStack Query hooks
    components/     feature-specific UI components
    hooks/          feature-specific hooks
    types/          feature-specific TypeScript types
    utils/          feature-specific helper functions
    stores/         feature-specific state stores

  # the Shared: holds core building blocks
  components/
    ui/             shadcn primitives as generated, plus our own wrappers
    layouts/        AppLayout, ContentLayout
    errors/         AppError, PageError, ErrorBoundary
    seo/            Head
  config/           env.ts and paths.ts
  hooks/            generic hooks
  lib/              preconfigured third-party libraries and global server data
  locales/          the app's text, one file per language
  types/            shared TypeScript types
  utils/            pure helper functions
  stores/           application state stores
  testing/          test setup, mocks, and factories
  assets/           application static files
```

Rules:

- Imports flow one way: shared → features → app. Never import upward.
- Features never import each other, so changing or deleting one breaks only the routes that use it.
- Features meet in a route. A page that shows two features imports both in its route.
- A feature gets only the folders it needs.
- Give each new feature its own zone in `.oxlintrc.json`, copied from the existing one.
- `lib/utils.ts` re-exports `cn` for the shadcn CLI only. Import `cn` from `'cn'`.
- Use `es-toolkit` for generic helpers. Add one to `utils/` only if it has none.
- Every API request and response type lives in `types/api.ts`.
- The app ships as one bundle. `router.tsx` imports each page directly (no `lazy` and no loaders).

Lint enforces the zones, `@/` imports across folders (except `./` for the same folder and below), no import cycles, no barrel files, kebab-case file and folder names, and named exports. Write imports with their `.ts` or `.tsx` extension.

## Routes

- Each route file in `app/routes/` exports a `<Name>Route` with the page's features inside `ContentLayout`.
- Page buttons, such as `Add channel`, go in `ContentLayout`'s `actions`.
- Data loads through the features' query hooks, not route loaders.

## State Management

Ask these in order, and stop at the first yes:

| Question                                            | Kind         | Tool                              |
| --------------------------------------------------- | ------------ | --------------------------------- |
| Does the server own it?                             | Server Cache | TanStack Query                    |
| Should a reload, a link or the back button keep it? | URL          | `useSearchParams` or `useParams`  |
| Is it being typed into a form?                      | Form         | React Hook Form with a Zod schema |
| Do distant parts of the app need it?                | Application  | Small Zustand store or Context    |
| Otherwise                                           | Component    | `useState` or `useReducer`        |

Rules:

- Server data stays in the cache. Read it through its hook, **never copy it into state or a store**.
- State starts local, and is lifted only as far as needed.
- Page numbers, filters, searches and selected items go in the URL.
- Context holds values that rarely change, such as a theme.
- Split global state into several small stores.
- An expensive first value uses an initializer function, such as `useState(() => create())`.

## API Layer

One preconfigured Axios instance lives in `lib/api-client.ts`. Behavior every request shares belongs there.

Each request has one file in `features/<name>/api/`, named after the request. It holds:

- The fetcher: a typed function that calls the client, named `getX` for one item, `getXList` for many, or `verbX` for a change, such as `getChannelList` or `startListening`.
- For a query: `getXQueryOptions()`, which packs the key with the fetcher, and a `useX({ queryConfig })` hook built from it, such as `getChannelListQueryOptions` and `useChannelList`.
- For a mutation: a `useVerbX({ mutationConfig })` hook, such as `useStartListening`. Its `onError` commonly shows a toast. Its `onSuccess` invalidates what changed, then calls the caller's `onSuccess`.

Copy the shape of `get-channel-list.ts` for a query and `start-listening.ts` for a mutation.

- Components call hooks. URLs, the client and query keys stay inside `api/` files.
- Hooks, prefetches and invalidations read every key from the query options.
- Query defaults live in `lib/react-query.ts`. Override a query's options in its `getXQueryOptions()` only when it needs different behavior (commonly `staleTime`, `gcTime` or `refetchInterval`); keep `queryConfig` in components for local UI conditions such as `enabled`.
- Each endpoint gets an MSW handler in `testing/mocks/handlers/`, in the same change.
- A page picks what to show from `data` before `isError`, so a failed background refetch keeps loaded content on screen.

## Components

- Extract a component for each unit of UI, with its own props. Never write a `renderX()` function inside a component.
- Find the repetition before building the abstraction. A little duplication is better than the wrong abstraction.
- Split a component that takes too many props, or let the caller pass pieces in through `children` or slot props.
- Keep code, styles and state close to where they're used. A family of components gets its own folder.
- Add generic components to `components/ui/` with the shadcn CLI, or wrap a third-party one there when shadcn has none.
- `children` is the most basic optimization: it doesn't re-render when the wrapper's state changes.
- Add an `aria-label` only when a test needs it to find an element with `getByRole`. Reuse text already on screen, such as a tooltip, or else write it in English with no translation key.

## Translation

UI text lives in `locales/en.ts` and `locales/vi.ts`, and every key exists in both.

- Keys are `shared.<block>.<key>` for App and Shared text, and `<feature>.<block>.<key>` for a feature's text. Keep every key at three levels, no flatter and no deeper.
- A feature uses only its own keys and `shared`.
- Each set of API codes gets its own block with the codes as keys, such as ``t(`channels.status.${status}`)``.
- Reserve `_` in keys for i18next suffixes, such as `_one` and `_other`.
- Components get text from `useTranslation`. Code outside components, such as a toast in `api/`, calls `i18n.t` at the moment it shows the text, so the text follows the current language.

## Errors

- Render errors: a page that throws shows `PageError` inside the layout, and a crash in the shell shows `AppError`.
- API errors: a failed mutation commonly reports itself through its toast, and a failed load through the page's own error state.
- Production error tracking isn't decided yet. Ask the user before adding a tool such as Sentry.

## Tests

Ship tests for two cases only:

- **API-backed flows:** integration tests, one file per route, in `app/routes/__tests__/`. Start from `renderApp(paths.<page>.getHref())` and test what the user sees — never assert on props, state or hooks.
- **Non-trivial pure logic:** unit tests in a `__tests__` folder next to the code, when the logic has real branching or edge cases.

Keep tests small and focus on edge cases. Everything else — client-only UI and simple helpers — needs no test.

- Fake the server, not the code. Set up data in `db`, or override a handler with `server.use(…)` to make a request fail.
- jsdom has no layout, so after a layout change look at the page in the browser pane at 390px and 1280px.

## Security

- The server enforces every rule. Checks in the client only decide what the UI shows.
- The access token stays in memory and the refresh token in an `HttpOnly` cookie, **never in `localStorage`**.
- HTML from user content renders only after `DOMPurify` sanitizes it.
- Load no third-party scripts, such as analytics or tag managers.

## Code Comments

**Default to no comments:** Most files need none. Add a comment only when omitting it would likely lead a future change to break something — a non-obvious invariant, an external constraint, or a library or browser quirk. If code isn't clear on its own, rename or simplify it instead.

- **Brief:** when a comment earns its place, keep it to one short sentence, written once where the constraint lives.
- **Doc comments:** use `/** */` for non-obvious caller contracts (such as preconditions or failure behavior) and `//` for inline constraints; skip JSDoc types, `@param` and `@returns`.
- **Plans:** describe what the code does now. For unfinished work, name the card that adds it, such as `Does nothing yet: S2-3 adds start and stop listening.` Write no `TODO`, `FIXME` or `XXX`.
- **Suppressions:** cover one line, name the rule and give a reason. Never suppress `react/rules-of-hooks` or `react/exhaustive-deps`.
- **Generated code:** leave the comments in `src/components/ui` as shadcn generated them.

## Checks

- **Run `npm run checks` before reporting work ready or pushing.**
- The pre-commit hook only fixes lint and format in staged files.
- Types, tests and the build run in `checks` and in CI.

## Task Tracking

Work is tracked on Trello, with one board and one design canvas per sprint.

| Sprint | Board                                                                                        | Canvas                                                                            |
| ------ | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `S0`   | [Phase 0 - Concept/Requirements](https://trello.com/b/AWtmVjbe/phase-0-concept-requirements) | N/A                                                                               |
| `S1`   | [Sprint 1 - App Shell](https://trello.com/b/4mU9eMMY/sprint-1-app-shell)                     | [LiveCatch Shell Layout](https://claude.ai/artifact/JaDArZNkSaYorXak31SKQb)       |
| `S2`   | [Sprint 2 - Channels](https://trello.com/b/lNKyrJkq/sprint-2-channels)                       | [LiveCatch Channels artboards](https://claude.ai/artifact/Gqe9siuuEATWK1cPq7xhmj) |
| `S3`   | [Sprint 3 - Theme & Language](https://trello.com/b/aBfQaqnr/sprint-3-theme-language)         | N/A                                                                               |

- **Lists:** Backlog → Queued → In Progress → In Review → Closed.
- **Access:** agents can read, edit and move cards, including comments and labels. Never create or delete a card.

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
