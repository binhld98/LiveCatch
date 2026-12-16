# Code Conventions

Each rule names what it protects. When a rule doesn't fit your case, stop and ask the user before bending it.

## Code Structure

`src` is organized into 3 clear layers (App, Feature and Shared) as following:

```text
src/
  # the App: wires providers and routes, and composes features
  app/
    app.tsx         <AppProvider><AppRouter /></AppProvider>
    provider.tsx    global providers and the last-resort error boundary
    router.tsx      the route tree: lazy pages, loaders, error boundaries
    routes/         thin page components mirroring URL structure

  # the Features: each folder represents a business domain
  features/<name>/
    api/            feature-specific API requests & React Query hooks
    components/     feature-specific UI components
    hooks/          feature-specific hooks
    types/          feature-specific TypeScript types
    utils/          feature-specific helper functions
    stores/         feature-specific state store

  # the Shared: holds generic building blocks
  components/
    ui/             shadcn primitives as generated, plus our own wrappers
    layouts/        AppLayout, ContentLayout
    errors/         AppError, PageError, ErrorBoundary
    seo/            Head
  config/           env.ts and paths.ts
  hooks/            generic hooks
  lib/              pre-configured 3rd-party libs and global server data
  types/            shared TypeScript types
  utils/            pure helper functions
  stores/           application state store
  testing/          test setup, mocks, and factories
  assets            application static files
```

Rules:

- Imports flow one way: shared → features → app. Never upward imports.
- Features never import each other, so changing or deleting one breaks only the routes use it.
- Features meet in a route. A page that shows two features imports both in its route.
- A feature gets only the folders it need.
- Give new feature its own zone in `.oxlintrc.json`, copied from the existing one.
- `lib/utils.ts` re-exports `cn` only for the shadcn CLI.
- Every API request and response type live in `types/api.ts`
- Code splits at routes. `router.tsx` loads each page with lazy.

Lint enforces the zones, `@/` imports across folders (`./` stays for the same folder and below), no import cycles, no barrel files, kebab-case file and folder names, and named exports. Write imports with their `.ts` or `.tsx` extension.

## Routes

Each route file in `app/routes/` does only two things:

- Exports `<Name>Route`, and a `clientLoader(queryClient)`.
- Render the page features inside `ContentLayout`.

A loader starts the page's queries and returns without waiting:

```tsx
export function clientLoader(queryClient: QueryClient) {
  return () => {
    void queryClient.query(getChannelListQueryOptions()).catch(noop)
    return null
  }
}
```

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

- Server data stays in the cache, and read it through its hook.
- State starts local, and lift only as far as needed.
- Page numbers, filters, searches and selected items go in the URL.
- Context holds values that rarely change, such as a theme.
- Split global state into several small stores.
- An expensive first value uses an initializer function.

## API Layer

A pre-configured Axios instance in `src/lib/api-client.ts`. Behavior every request shares belongs there.

Each request has one file in `features/<name>/api/`, named after the request. It holds:

- The fetcher: a typed function that calls the client. A request for one item is `getX`, and for many `getXList`. A change is `verbX`.
- For a query: `getXQueryOptions()`, which packs the key with the fetcher, and a `useX({ queryConfig })` hook built from it.
- For a mutation: a `verbX({ mutationConfig })` hook. Its `onError` shows a toast. Its `onSuccess` invalidates what changed.

Copy the shape of `get-channel-list.ts` for a query and `start-listening.ts` for a mutation.

- Components call hooks. URLs, the client and query keys stay inside `api/` files.
- Every key comes from the query options. Hooks, loaders, and invalidations read key from that.
- Freshness comes from the defaults in `lib/react-query.ts`.
- Each endpoint gets a MSW handler in `testing/mocks/handlers/`.
- A failed background refetch leaves the loaded content on screen.

## Components

- Extract a component for each unit of UI, with its own props. Never use `renderX()` function inside a component.
- Find the repetition before building the abstraction. A little duplication is better than the wrong abstraction.
- Split component which takes too many props, or let the caller pass pieces in through `children` or slot props.
- Keep code, styles and state close to the where they're used. A family of components gets its own folder.
- Use shadcn CLI to generate generic components in `components/ui/`, or wrap new one if it doesn't have.
- `children` is the most basic optimization, it doesn't re-render when the child's state changes.

## Errors

- Render errors: A page that throws shows `PageError` inside the layout, a crash in the shell shows `AppError`.
- API errors: A failed mutation reports itself through its toast, and a failed load through its own "Try again" page.
- Not dedided yet but any errors that occur in production should be tracked by report tools such as Sentry.

## Tests

- A change in behavior ships tests. Most are integration tests, one file per route, in a `__tests__` beside it.
- Test what the user sees starting from `renderApp(paths.<page>.getHref())`, never on props, state or hooks.
- Fake the server, not the code. Set up data in `db`, or override a handler with `server.use(…)` to make a request fail.
- jsdom has no layout, so after a layout change look at the page in the browser pane at 390px and 1280px.

## Security

- The server enforces every rule. Checks in the client only decide what the UI shows.
- The access token stays in memory and the refresh token in an `HttpOnly` cookie.
- HTML from user content renders only after `DOMPurify` sanitizes it.
- Load no third-party scripts, such as analytics or tag managers.

## Checks

- Run `npm run checks` before reporting work ready or pushing.
- The pre-commit hook only fixes lint and format in staged files.
- Types, tests and the build run in `checks` and in CI.
