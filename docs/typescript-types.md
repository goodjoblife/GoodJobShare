# TypeScript Type Definition Conventions

## `type` vs `interface`

Use `type` by default for object shapes. Use `interface` only when the type is explicitly designed to be extended or implemented:

```ts
// ✓ object shapes
type State = { ... };
export type CompanyOverview = { ... };

// ✓ interface when extension is the intent
export interface ServerSideRender<Params> { fetchData: ... }

// ✓ function types
export type Thunk<A extends Action> = (dispatch: Dispatch<A>, getState: GetState) => unknown;
```

## Where types live

Listed by priority — prefer the first location that fits:

1. **`src/apis/<domain>.ts`** — shared types extracted from GraphQL fragments
2. **`src/reducers/<slice>.ts`** — exported types that represent what is stored in Redux after the reducer flattens/transforms the API response; consumed by selectors and components. `type State` itself is always file-private; the whole state shape is exposed via `RootState` in `reducers/index.ts`. If the stored type can be imported directly from `src/apis/`, prefer importing over redefining. When the stored shape differs (e.g. a wire value normalized to an enum), the stored type takes the plain name and the API type gets a `Response` suffix (`AspectRatingStatistics` / `AspectRatingStatisticsResponse`), since components consume the stored one.
3. **`src/constants/`** — enums and their associated lookup maps
4. **`src/types/`** — cross-cutting types (e.g. `ServerSideRender`)

For API-specific rules see [apis.md](apis.md).

## Placement within a file

Declare types right after the imports and before any logic (constants, functions, components):

Preferred:

```ts
import React from 'react';
import { Company } from 'apis/company';

type Props = { company: Company };

const MAX_COUNT = 10;

const CompanyCard = ({ company }: Props) => { ... };
```

Avoid declaring types after logic has begun:

```ts
const MAX_COUNT = 10;

type Props = { company: Company };
```

## Enums

Use for discrete string-valued constant groups that need to be used as both values and types. Always a named export (never `export default`); keys are `SCREAMING_SNAKE_CASE` regardless of the source's original casing, values are left as-is:

```ts
export enum Aspect {
  GENDER = '性別友善度',
  WORK_LIFE_BALANCE = '工作與生活平衡',
  ...
}
```

When an enum's values must match a GraphQL enum, mirror it exactly and mark the sync point with a comment referencing the schema type name, e.g. `// Must be the same as graphql schema (EmploymentType)`.

### Translation / lookup maps

Pair an enum with a `camelCase` `Record<Enum, string>` named `<enumName>Translation` (not the enum's own name):

```ts
export const employmentTypeTranslation: Record<EmploymentType, string> = {
  [EmploymentType.FULL_TIME]: '全職',
  ...
};
```

## Nullable fields

Use `T | null`, not `?: T`. GraphQL nullable fields are always present in the response, never absent:

```ts
// ✓
salary: { amount: number; type: string } | null;

// ✗
salary?: { amount: number; type: string };
```

## `unknown` placeholders

Unresolved types are temporarily typed as `unknown` with a TODO. Replace them as the data shape becomes clear:

```ts
// TODO: replace with proper CompanyInIndex type
export type CompanyInIndex = unknown;
```
