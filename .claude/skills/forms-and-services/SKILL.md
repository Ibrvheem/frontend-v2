---
name: forms-and-services
description: Usage guide for building forms (Controlled* components + _hooks/use-* form hooks) and reading and writing data (service.ts, action(), types.ts) — includes the Controlled component reference and a full worked example
user-invocable: true
---

# Forms & Services — Usage Guide

How every feature reads and writes data and renders forms. The *rules* are enforced
by the `design-rules` skill; this is the how-to reference.

## Feature anatomy

Every feature lives at `app/(section)/[feature]/` with this shape:

```
app/(dashboard)/posts/
  page.tsx          server component — fetches via service, never "use client"
  loading.tsx       route-level skeleton
  types.ts          Zod schemas + inferred types
  service.ts        reads, and mutations wrapped in action()
  _components/      client components (forms, cards, modals)
  _hooks/           use-[feature].ts form/mutation hooks
```

Data flows: `page.tsx` → `service.ts` → your data, and forms flow:
`_components/form.tsx` → `_hooks/use-x.ts` → `service.ts`.

## The data layer

<!-- builtin -->
### The database

Tables live in the `schema` folder of `@repo/database`. After changing one, run
`pnpm db:generate` and restart `pnpm dev`. Import everything from the package root,
including query helpers like `eq`:

```ts
import { db, schema, desc, eq } from "@repo/database";
```

### `service.ts` — reads and mutations

```ts
"use server";

import { db, schema, desc, eq } from "@repo/database";
import { action } from "@/lib/action";
import { createPostPayload, getPostsPayload } from "./types";

// reads: camelCase
export const getPosts = action({ input: getPostsPayload }, async ({ input, user }) =>
  db
    .select()
    .from(schema.posts)
    .where(eq(schema.posts.userId, user.id))
    .orderBy(desc(schema.posts.createdAt))
    .limit(20)
    .offset((input.page - 1) * 20),
);

// mutations: PascalCase
export const CreatePost = action({ input: createPostPayload }, async ({ input, user }) => {
  const [post] = await db
    .insert(schema.posts)
    .values({ ...input, userId: user.id })
    .returning();
  return post;
});
```

<!-- /builtin -->
<!-- backend -->
### `service.ts` — reads and mutations

Data comes from your backend through `api` from `@/lib/api`, which sends the signed-in user's token:

```ts
"use server";

import { action } from "@/lib/action";
import { api } from "@/lib/api";
import { createPostPayload, getPostsPayload, type Post } from "./types";

// reads: camelCase
export const getPosts = action({ input: getPostsPayload }, ({ input }) =>
  api.list<Post>(`posts?page=${input.page}`),
);

// mutations: PascalCase
export const CreatePost = action({ input: createPostPayload }, ({ input }) =>
  api.post<Post>("posts", input),
);
```

`api.get`, `post`, `put`, `patch` and `delete` return the response's `data`. `api.list` returns
`Paginated<T>`. A refused call throws, and `action()` returns the backend's message as the error.

<!-- /backend -->
Rules:
- `"use server"` at the top, always. Every export can be called from the browser, so
  every export goes through `action()`
- `action()` refuses signed-out users, validates `input` with Zod and catches errors.
  Pass `public: true` only for things anyone may call; `user` can then be null
<!-- builtin -->
- Being signed in is not enough: always filter by `user.id` (or check the role) so
  people can't read or change someone else's rows
<!-- /builtin -->
<!-- backend -->
- Being signed in is not enough: the backend must check that the user owns what they ask for
<!-- /backend -->
- It resolves to a `Result`: `{ ok: true, data }` or `{ ok: false, error: { code, message, fields? } }`.
  It never throws, so branch on `result.ok`
- To fail on purpose, throw `notFound()`, `forbidden()` or `conflict("...")` from `@/lib/result`.
  Other errors are logged and the user sees a generic message
- API routes use `route()` from `@/lib/action`, which returns the same shape as JSON.
  It does not check the session, so call `getUser()` yourself

### Auth

- Server: `getUser()` from `@/lib/auth/server` returns the user or null
- Client: `authClient` from `@/lib/auth/client` for sign in, sign up and sign out. The auth
<!-- builtin -->
  forms call it directly instead of a `service.ts`, which keeps Better Auth's rate limits
<!-- /builtin -->
<!-- backend -->
  forms call it directly instead of a `service.ts`. It posts to `app/api/auth/[action]`
<!-- /backend -->

### `types.ts` — Zod schemas

```ts
import { z } from "zod";

export const getPostsPayload = z.object({ page: z.number().int().min(1) });
export const createPostPayload = z.object({
  title: z.string().min(1, "Title is required"),
});

export type CreatePostPayload = z.infer<typeof createPostPayload>;
```

<!-- builtin -->
Row types come from the table: `typeof schema.posts.$inferSelect`. For lists with pages,
return `Paginated<T>` from `@/lib/result` and pass its `meta` to `AppPagination`.
<!-- /builtin -->
<!-- backend -->
Describe what the backend returns here too, like `Post`. For lists with pages, use `api.list`
and pass its `meta` to `AppPagination`.
<!-- /backend -->

## The form layer

**Never use raw `register()`.** Every form = a `use-[feature]` hook in `_hooks/`
plus `Controlled*` components inside `<Form {...form}>`.

### Form hook — `_hooks/use-create-post.ts`

```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { createPostPayload, type CreatePostPayload } from "../types";
import { CreatePost } from "../service";

export function useCreatePost() {
  const { push } = useRouter();
  const form = useForm<CreatePostPayload>({
    resolver: zodResolver(createPostPayload),
    defaultValues: { title: "" },
  });
  const { handleSubmit, formState: { isSubmitting } } = form;

  const onSubmit = handleSubmit(async (data) => {
    const result = await CreatePost(data);
    if (!result.ok) {
      toast.error(result.error.message);
      return;
    }
    toast.success("Post created");
    push("/posts");
  });

  return { form, onSubmit, isSubmitting };
}
```

### Wiring the form component — `_components/create-post-form.tsx`

```tsx
"use client";

import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import ControlledInput from "@/components/molecules/controlled-input";
import { useCreatePost } from "../_hooks/use-create-post";

export function CreatePostForm() {
  const { form, onSubmit, isSubmitting } = useCreatePost();

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <ControlledInput name="title" label="Title" />
        <Button type="submit" loading={isSubmitting}>
          Create post
        </Button>
      </form>
    </Form>
  );
}
```

Notes:
- `<Form {...form}>` provides the RHF context — `Controlled*` components find their
  field by `name` alone
- `<Button loading={isSubmitting}>` handles the spinner + disable; never hand-roll one

### Controlled component reference — `components/molecules/`

All take `name` (RHF field name) and render label/error/description themselves.

| Component | Import | Key props beyond `name`/`label` |
|---|---|---|
| `ControlledInput` | `controlled-input` | `type`, `placeholder`, `showEyeIcon` (password toggle), `icon` (left icon), `rightLink` ({label, href} in label row), `rightAddon` (element inside input), `optional`, `disabled`, `readOnly`, `min`, `onChange`, `inputClassName`, `labelClassName` |
| `ControlledTextarea` | `controlled-textarea` | `placeholder`, `optional`, `disabled`, `readOnly` |
| `ControlledSelect` | `controlled-select` | `values: {name, value}[]`, `placeholder`, `onChange`; list pagination: `hasMore`, `paramName`, `onShowMore` (Show More appends to a URL search param) |
| `ControlledCombobox` | `controlled-combobox` | searchable select: `options: {value, label, icon?}[]`, `searchPlaceholder`, `emptyText`, `renderOption`, `onChange` |
| `ControlledCheckboxGroup` | `controlled-checkbox` | `options: {label, value}[]` — field value is a `string[]` |
| `ControlledDateTimePicker` | `controlled-date-picker` | `showTime` (default true), `disablePast`, `onChange` — field value is a `Date` |
| `ControlledPhoneInput` | `controlled-phone-input` | country-code picker + national number; field value is E.164 (`+2348012345678`); `inputClassName`, `labelClassName` |

Not RHF-bound (controlled via props, wire with `FormField` yourself if needed):

| Component | Usage |
|---|---|
| `PillTabs` (`pill-tabs`) | `tabs: {value, label, content}[]`, with a highlight that glides to the active tab |
| `EmptyState`, `ErrorState` (`states`) | `title`, `description` and one action as children; `message`, `onRetry`, `retrying` |
| `OtpInput` (`otp-input`) | 6-digit code entry: `value`, `onChange`, `disabled` — see the auth verification forms |
| `FileDropzone` (`file-dropzone`) | `onFileChange(file)`, `label`, `accept`, `previewUrl`, `helperText` — pair with `UploadFile` from `app/(dashboard)/storage/service.ts` (presigned-URL upload with client-side image compression) |

### Mutation hooks (non-form actions)

Toggles/deletes use `useTransition` + optimistic state — no `useEffect`:

```tsx
"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ToggleLike } from "../service";

export function useToggleLike(id: string, initial: boolean) {
  const [liked, setLiked] = useState(initial);
  const [isPending, startTransition] = useTransition();

  const toggle = () => {
    const prev = liked;
    setLiked(!liked); // optimistic
    startTransition(async () => {
      const result = await ToggleLike({ id });
      if (!result.ok) {
        setLiked(prev); // revert
        toast.error(result.error.message);
      }
    });
  };

  return { liked, toggle, isPending };
}
```

## Checklist for a new feature

<!-- builtin -->
1. Add or change tables in the database schema, then `pnpm db:generate`
<!-- /builtin -->
<!-- backend -->
1. Check the backend has the endpoints you need
<!-- /backend -->
2. `types.ts` — Zod payload schemas
3. `service.ts` — `"use server"`, `action()`, correct naming
4. `_hooks/use-[feature].ts` — form hook (or `useTransition` mutation hook)
5. `_components/` — `<Form {...form}>` + `Controlled*` + `<Button loading>`
6. `page.tsx` stays a server component; add `loading.tsx` skeleton
