# Convention

## Code Structure

### 3-Layer Mental Model

`src` is organized into **3 clear layers**:

```text
src/
 |- app/        # Layer 3: App = glues everything together
 |- features/   # Layer 2: Feature = self-contained business domain
 |
 |              # Layer 1: Shared = generic building blocks
 |- components/ # Resuable UI primitives & layouts
 |- hooks/      # Generic hooks
 |- stores/     # Application state store
 |- lib/        # Pre-configured 3rd-party libs
 |- config/     # Env vars & global config
 |- types/      # Shared TypeScript types
 |- utils/      # Pure helper functions
 |- testing/    # Test setup, mocks, and factories
 |- assets      # Application static files
```

Rules:

- Imports flow one way: shared → features → app
- No cross-feature or upward imports
- Features meet in a route in app
- A feature gets only the folders it need
- No barrel files: import the file it self instead
- Use `@/` across folders and `./` for siblings
- Give each new feature its own zone in `.oxlintrc.json`.
- Code split at routes, not finer.

### The `src/app/`

`src/app/` is the **glued layer** at the top of the app. Its job is to wire global providers, define routes, guard protected pages, and compose features together:

```text
src/app
 |- app.tsx
 |- provider.tsx    # Central global context providers
 |- router.tsx      # Route map, auth guards, and lazy loading
 |- routes/         # Thin page components mirroring URL structure
      |- app-route.tsx
      |- channels.tsx
      |- not-found.tsx
      ...
```

Each route file does only two things:

- Exports an optional `clientLoader(queryClient)` to prefetch data
- Composes feature components inside a layout

### The `src/features/`

Most of application code lives in `src/features/`. Each folder represents a **business domain**, acting live a mini self-contained app:

```text
src/features/<awesome-feature>
 |- api/        # Feature-specific API requests & React Query hooks
 |- components/ # Feature-specific UI components
 |- hooks/      # Feature-specific hooks
 |- stores/     # Feature-specific state store
 |- types/      # Feature-specific TypeScript types
 |- utils/      # Feature-specific helper functions
```

## State Management

Use the right tool for each kind of state:

| Ask in order                         | Kind         | Tools                                         |
| ------------------------------------ | ------------ | --------------------------------------------- |
| Does the server own it?              | Server Cache | TanStack Query                                |
| Should a reload or a link keep it?   | URL          | React Router (`useParams`, `useSearchParams`) |
| Is it being typed into a form?       | Form         | React Hook Form + Zod                         |
| Do distant parts of the app need it? | Application  | Small Zustand or Context                      |
| Otherwise                            | Component    | `useState` / `useReducer`                     |

Rules:

- Start local, and lift only as far as needed.
- Split global state into several small stores.
- Context is for data that changes rarely.
- Use an initializer function for an expensive first value

## API Layer

Split API logic into **2 clean pieces**:

- One shared pre-configured Axios instance in `src/lib/api-client.ts` handles cross-cutting concerns once.
- One file per operation in `features/<awesome-feature>/api/` contains types, fetcher and hook.

Rules:

- Never build raw requests directly in component
- Name a request for one item `getX` and for many `getXList`
- Query also contain query options, and mutation also contain input validation
- Hooks, loaders, and invalidations all read the key from the query options

## Components

Rules:

- Keep code, styles and state close to the where they're used
- Never use a render function inside component, extract to a new component instead
- Split component which takes too many props, or let the caller pass pieces in through `children` or slot props
- `children` is the most basic optimization, it doesn't re-render when the child's state changes
- `components/ui/` mostly contains shadcn/ui generated components
