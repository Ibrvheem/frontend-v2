---
name: code-review
description: Review frontend code for quality, correctness, and design rule violations
user-invocable: true
---

## Design Rules

### Rule #1: Follow the radius scale
- `rounded-lg` for cards and dialogs; `rounded-md` for buttons, fields, menus and badges
- `rounded-full` only on avatars and switches. Flag any other radius, square bordered boxes and arbitrary values

## Zod Typing Convention

Input types must be defined with Zod schemas, not plain TypeScript `interface` or `type`. Place them in `types.ts` co-located with the feature.

```ts
import { z } from "zod";

export const itemSchema = z.object({ ... });
export type Item = z.infer<typeof itemSchema>;
```

<!-- builtin -->
Row types come from the table (`typeof schema.items.$inferSelect`). Actions return `Result` from `@/lib/result`, do not write a schema for it.
<!-- /builtin -->
<!-- backend -->
Backend response types live in `types.ts` too. Actions return `Result` from `@/lib/result`, do not write a schema for it.
<!-- /backend -->

- Schema variable: `camelCase` ending in `Schema`
- Type export: `PascalCase` matching the resource name

## Review Checklist

When reviewing code, check for:

1. **Design violations** — any radius outside the scale (see Rule #1)
2. **Server components** — `page.tsx` and `layout.tsx` must never have `"use client"` (see Rule #2)
3. **Loading skeletons** — every data-fetching page/section must have a skeleton (see Rule #3)
4. **No `useEffect`** — flag any usage; confirm it's truly in the 1% exception category (see Rule #4)
5. **No icons** — use text labels instead; flag any lucide/icon imports unless the use is universally unambiguous or explicitly requested
<!-- builtin -->
6. **Data access**: `service.ts` has `"use server"` and every export goes through `action()`, filtered by `user.id` or a role check
<!-- /builtin -->
<!-- backend -->
6. **Data access**: `service.ts` has `"use server"`, every export goes through `action()`, and backend calls use `api`
<!-- /backend -->
6. **TypeScript** — all props explicitly typed, no `any`
6. **Zod schemas** — input types use Zod, not plain `interface` or `type`
7. **No inline styles** — use Tailwind classes only, no `style={{}}` props
8. **No hardcoded colors** — use design tokens, not hex values
9. **Component structure** — functional components only, no class components
10. **Naming** — PascalCase components, camelCase utils, UPPER_SNAKE_CASE constants

## Output Format

For each issue found, report:
- **File + line** — where the violation is
- **Rule** — which rule it breaks
- **Fix** — what to change it to
