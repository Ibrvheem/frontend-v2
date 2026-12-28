---
name: design-rules
description: Enforce component patterns, Tailwind conventions, and naming standards
user-invocable: true
---

## Rule #1 — Follow DESIGN.md
- `DESIGN.md` at the repo root is the source of truth for how the UI looks (colour, type, spacing, radius, motion, states, copy, icons)
- Read it before building or changing any UI
- Rounding: `rounded-lg` for cards and dialogs, `rounded-md` for buttons, fields, menus and badges, `rounded-full` for avatars and switches
- Works in light and dark: use tokens only, and check both
- No icons unless the project owner approved that specific icon in that spot

## Rule #2 — Pages and Layouts Are Always Server Components
- `page.tsx` and `layout.tsx` files must never have `"use client"`
- Keep data fetching, redirects, and auth checks in server components
- Push interactivity down into leaf client components

## Rule #3 — Always Provide a Loading Skeleton
- Every page or section that fetches data must have a corresponding loading state
- Use `loading.tsx` next to `page.tsx` for route-level skeletons (Next.js Suspense boundary)
- For component-level async sections, wrap with `<Suspense fallback={<YourSkeleton />}>`
- Empty and failed states use `EmptyState` and `ErrorState` from `@/components/molecules/states`
- Build skeletons with `<Skeleton>` from `@/components/ui/skeleton` — match the shape of the real UI
- Never leave a blank/empty screen while data loads

## Rule #4 — Never Use `useEffect`
- `useEffect` is banned in 99% of cases. Do not reach for it by default
- **Fetch data** → use server components or server actions, not `useEffect` + `useState`
- **Derived state** → compute it inline during render, not in an effect
- **Subscriptions / external stores** → use `useSyncExternalStore`
- **DOM measurements / third-party lib setup** → the rare 1% where it is acceptable
- If you are about to write `useEffect`, stop and ask: can this be a server component, a server action, or derived state?

## Data Patterns

> The full guide, with a worked example, is the `forms-and-services` skill. These are
> the enforced rules.

- Every feature gets a `service.ts` at `app/(section)/[feature]/service.ts` with `"use server"` at the top
- Every export in it goes through `action()` from `@/lib/action`, reads included. That is what checks the session and the input
<!-- builtin -->
- Always filter by `user.id` or check the role. Signed in does not mean allowed
<!-- /builtin -->
<!-- backend -->
- Call the backend with `api` from `@/lib/api`, never with `fetch`
<!-- /backend -->
- Callers branch on `result.ok`. Show `result.error.message`, never a raw error
- Naming: reads use `camelCase` (`getGames`), mutations use `PascalCase` (`CreateThing`)
<!-- builtin -->
- Payload schemas live in `types.ts`. Row types come from the table with `$inferSelect`
<!-- /builtin -->
<!-- backend -->
- Payload schemas and backend response types live in `types.ts`
<!-- /backend -->
- Server code gets the user from `getUser()` in `@/lib/auth/server`. Client code uses `authClient` from `@/lib/auth/client`. Never read the session cookie yourself

## Rule #5 — Avoid Icons
- Do not use icons by default. Prefer text labels, abbreviations, or typographic treatments
- Icons are acceptable when they reinforce a concept visually (e.g. a coin icon next to a coin count) or the meaning is universally unambiguous
- Never use an icon as the sole label for something that isn't immediately obvious

## Hook Patterns

### Form hooks — `_hooks/use-[feature].tsx`
Use react-hook-form + zodResolver. Co-locate inside the feature's `_hooks/` folder.

```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { SomePayload, somePayloadSchema } from "../types";
import { SomeAction } from "../service";

export function useSomeFeature() {
  const { push } = useRouter();
  const form = useForm<SomePayload>({
    resolver: zodResolver(somePayloadSchema),
    defaultValues: { ... },
  });
  const { handleSubmit, formState: { isSubmitting } } = form;

  const onSubmit = handleSubmit(async (data) => {
    const result = await SomeAction(data);
    if (!result.ok) {
      toast.error(result.error.message);
      return;
    }
    toast.success("Saved");
    push("/somewhere");
  });

  return { form, onSubmit, isSubmitting };
}
```

### Mutation hooks (non-form) — `_hooks/use-[action].tsx`
For non-form interactions (toggles, deletes, etc.) use `useTransition` with optimistic state. No `useEffect`.

```tsx
"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { SomeAction } from "../service";

export function useSomeAction(id: number, initialState: boolean) {
  const [state, setState] = useState(initialState);
  const [isPending, startTransition] = useTransition();

  const trigger = () => {
    const prev = state;
    setState(!state); // optimistic update

    startTransition(async () => {
      const result = await SomeAction({ id });
      if (!result.ok) {
        setState(prev); // revert on failure
        toast.error(result.error.message);
      }
    });
  };

  return { state, trigger, isPending };
}
```

### Date/time formatting
Always use `dayjs` with the `relativeTime` plugin — never write custom time helpers.

```ts
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
dayjs.extend(relativeTime);

dayjs(dateStr).fromNow(); // "3 hours ago"
```

## Component Patterns

### Buttons — always use `<Button>` from `@/components/ui/button`
- **Never** render a plain `<button>` for an actionable button. Use the shared `<Button>` component so sizing, variants, focus states, and the loading spinner stay consistent app-wide.
- **Loading states use the `loading` prop** — it automatically disables the button *and* renders the spinner. **Never** hand-roll a spinner (e.g. `{busy && <Loader2 className="animate-spin" />}`) inside a button.
  ```tsx
  // ✅ do this
  <Button loading={busy} onClick={onSave}>Save</Button>

  // ❌ never this
  <button disabled={busy} onClick={onSave}>
    {busy && <Loader2 className="animate-spin" />} Save
  </button>
  ```
- Pick a `variant` (`default` | `outline` | `secondary` | `ghost` | `destructive` | `link`) and `size` (`default` | `sm` | `xs` | `lg` | `icon…`) for styling. Only add `className` for layout (`w-full`, `flex-1`).
- If `disabled` also has non-loading conditions, keep those in `disabled` and let `loading` own the busy state: `<Button loading={busy} disabled={!isValid}>`.
- The **only** acceptable standalone spinner is a **non-button** status indicator — a search "Searching…" row, a section "loading…" placeholder, etc. Button spinners are never hand-rolled.
