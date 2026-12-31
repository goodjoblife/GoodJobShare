# SSR `fetchData` Convention

Pages that need SSR data fetching attach a static `fetchData` method to the component.

## Key files

- `src/types/serverSideRender.ts` — `ServerSideRender<Params>` interface

## Conventions

### 1. Typing the component

Define a `Params` type for the URL params, then intersect `React.FC` with `ServerSideRender<Params>`:

```tsx
import { ServerSideRender } from 'types/serverSideRender';

type Params = {
  companyName: string;
  aspect: string;
};

const MyProvider: React.FC & ServerSideRender<Params> = () => {
  // render
};
```

### 2. Writing `fetchData`

Destructure `store: { dispatch }` and spread the rest as `props`. Use routing selectors on `props` to extract URL params and query string. Return `Promise<unknown>`.

```tsx
MyProvider.fetchData = async ({
  store: { dispatch },
  ...props
}): Promise<unknown> => {
  const params = paramsSelector<Params>(props);
  const query = querySelector(props);
  // derive values from params/query, then dispatch
  return dispatch(someAction(...));
};
```

### 3. Routing selectors

Selectors from `common/routing/selectors` (`paramsSelector`, `querySelector`, etc.) must **only** be called inside `fetchData`. They depend on `match` and `location` injected by the SSR framework, which are not available during client-side rendering.

In components, use React Router hooks instead:

| Selector | Hook equivalent |
|---|---|
| `paramsSelector` | `useParams()` |
| `pathnameSelector` / `searchSelector` | `useLocation()` |
| `querySelector` | `useLocation()` + `qs.parse()` |
| `pathSelector` | `useRouteMatch()` |

### 4. Cover everything the page reads

`fetchData` must dispatch the actions for every piece of remote data the page reads during SSR. That includes data read by shared UI components and the layout, not only by the provider. A miss raises no error. The block is just absent from the SSR HTML (SEO, first paint) until the client fetches it.

`npm run check:ssr-fetch-data` checks this statically. It starts from `routes.js` the same way the server does, and compares the store keys that `useSelector` reads in the rendered import tree with the keys written by actions reachable from `fetchData`.

The import tree can include components the page never renders, so some reads need an exemption. Every marker needs a reason:

- `// ssr-client-only: <reason>` on the line above the `useSelector` statement: this data should not be server-rendered on any page, e.g. per-user data. If any page's `fetchData` fetches it, the marker is out of date and reported as an error.
- `// ssr-skip: <slice>.<key> <reason>` on the line above `fetchData`: this page does not need it, because the component is imported but not rendered, or is intentionally client-only here. A page without `fetchData` adds an empty one to carry the marker. An `ssr-skip` that matches nothing is an error.

The check also reports:

- Data that `fetchData` fetches but nothing on the page reads. Remove it from `fetchData`.
- A `useSelector` whose store key it cannot determine. Write selectors as `state => state.<slice>.<key>`, not with ramda `path([...])`.
