# Next.js App Template

An opinionated Next.js template. Login, the design system, forms, data access and folder structure are already decided, so you can start on your product.

It has one way to do each thing:

- Pages are server components, and `useEffect` is a last resort.
- Every server action goes through `action()` and returns a `Result`.
- Every form uses the `Controlled*` fields with its own hook.
- Every feature has the same folder shape.
- Colours, spacing and motion come from `DESIGN.md`, not from each page.

The look is quiet and monochrome, in light and dark, with small, quick animations. The starter home page has a Components tab that shows it all.

The same rules ship as Claude Code skills, so AI-written code follows them too.

<!-- template -->
## Create a new project

```bash
npx github:Ibrvheem/frontend-v2 my-app --mono     # apps/webapp + packages/database
npx github:Ibrvheem/frontend-v2 my-app --single   # one plain Next.js app
```

Then `cd my-app && pnpm dev`. Sign up works right away, with nothing to fill in.

Already have a backend with its own login? Add `--backend`. You get the same screens calling your API at `BASE_URL`, without Better Auth or a database.

Add `--github` to also create a private GitHub repo and push to it. This needs the [gh](https://cli.github.com) tool, signed in.

Leave the flags out and it asks. The backend version of the login code is in `bin/backend`, and is copied over `apps/webapp`. It copies the template, sets the name, writes `.env`, installs packages and makes the first commit. Work on the template itself in the monorepo layout; the single app is generated from it.

<!-- /template -->
## Stack

<!-- mono -->
- **Turborepo + pnpm workspaces**
<!-- /mono -->
- **Next.js** (App Router) + React 19 + TypeScript
- **Tailwind CSS v4** + **shadcn/ui**
<!-- builtin -->
- **Drizzle + Postgres**
- **Better Auth**: sign up, email codes, sign in, password reset
<!-- /builtin -->
<!-- backend -->
- **Login through your own backend**: sign up, email codes, sign in, password reset
<!-- /backend -->
- **react-hook-form + Zod**, **Framer Motion**, **sonner**

## Getting started

```bash
pnpm install
cp -n apps/webapp/.env.example apps/webapp/.env   # then fill it in
pnpm dev
```

<!-- builtin -->
`.env` needs a `BETTER_AUTH_SECRET`; the create command writes one for you.

While `DATABASE_URL` is empty, `pnpm dev` runs a small local Postgres, applies the migrations and keeps the data in `.local-db`. Delete that folder to start over. Emails, including sign-up codes, print in the terminal until you add an email key.

## Changing the database

1. Edit the tables in `packages/database/src/schema`.
2. Run `pnpm db:generate` to write a migration.
3. Restart `pnpm dev`. The local database picks it up.

## Before you deploy

Set these on your host:

- `DATABASE_URL`: your Postgres, then run `pnpm db:migrate` with it in `.env`
- `BETTER_AUTH_SECRET`, plus `BETTER_AUTH_URL` and `NEXT_PUBLIC_SITE_URL` set to your real address
- `RESEND_API_KEY` and `EMAIL_FROM`: without them nobody receives a sign-up code
- the `S3_*` values, if you use file uploads

<!-- /builtin -->
<!-- backend -->
Set `BASE_URL` in `.env` to your backend's address. Login works once it is running.

## Your backend

Every response is JSON shaped `{ "success": true, "message": "...", "data": ... }`. Refusals use a 4xx status, and their `message` is shown to the user.

| Call | Body | `data` it returns |
|---|---|---|
| `POST /auth/signup` | `name`, `email`, `password` | anything. It emails a 6-digit code |
| `POST /auth/verify-otp` | `email`, `otp` | `access_token`, `refresh_token` to sign in at once, or nothing |
| `POST /auth/resend-otp` | `email` | nothing |
| `POST /auth/signin` | `email`, `password` | `access_token`, `refresh_token`. 403 only if the email is not verified |
| `POST /auth/refresh` | `refresh_token` | `access_token`, `refresh_token` |
| `POST /auth/logout` | `refresh_token` | nothing |
| `POST /auth/forgot-password` | `email` | nothing. It emails a 6-digit code |
| `POST /auth/verify-reset-otp` | `email`, `otp` | `reset_token` |
| `POST /auth/reset-password` | `new_password`, with `reset_token` as the bearer token | nothing |
| `GET /users/me` | | `id`, `name`, `email` |

- `access_token` should be a JWT with `exp`, so the app knows when to refresh it.
- Different paths or field names? Change them in `apps/webapp/app/api/auth/[action]/route.ts`, plus `lib/auth/server.ts` for `users/me` and `lib/auth/tokens.ts` for `auth/refresh`.
- Calls come from the Next.js server, not the browser. You don't need CORS, but a rate limit per IP address would count all users as one.

## Before you deploy

Set these on your host:

- `BASE_URL`: your live backend
- `NEXT_PUBLIC_SITE_URL`: your real address
- the `S3_*` values, if you use file uploads

<!-- /backend -->
## Make it yours

1. `package.json`: change `name`.
2. `apps/webapp/lib/config.ts`: app name, description and company.
3. `apps/webapp/app/globals.css`: `--hue` and `--tint` set the grey for both themes. For a brand colour, change `--primary`.
4. `apps/webapp/app/icon.svg`: your icon.
5. `apps/webapp/app/(legal)`: replace the placeholder policies.
6. `DESIGN.md`: adjust the rules to your product.

## Structure

<!-- mono -->
```
apps/webapp/
  app/(auth)/        sign-in, sign-up, email verification, password reset
  app/(dashboard)/   signed-in app, with the top bar in layout.tsx
  app/(legal)/       policy placeholders
  components/nav-links.tsx  the pages in the top bar
  components/ui/     shadcn components
  components/molecules/  form fields, tabs, empty and error states, pagination, dropzone
  components/motion/     entrance animations
  lib/config.ts      app name and branding
  lib/action.ts      wrappers for server actions and API routes
  lib/result.ts      the Result shape they return
  lib/auth/          getUser() for the server, authClient for the browser
  lib/email.ts       sends email through Resend
  proxy.ts           route protection
packages/database/   Drizzle schema, migrations, db client and the local dev database
```

<!-- /mono -->
<!-- single -->
```
app/(auth)/        sign-in, sign-up, email verification, password reset
app/(dashboard)/   signed-in app, with the top bar in layout.tsx
app/(legal)/       policy placeholders
components/nav-links.tsx  the pages in the top bar
components/ui/     shadcn components
components/molecules/  form fields, tabs, empty and error states, pagination, dropzone
components/motion/     entrance animations
lib/config.ts      app name and branding
lib/action.ts      wrappers for server actions and API routes
lib/result.ts      the Result shape they return
lib/auth/          getUser() for the server, authClient for the browser
lib/email.ts       sends email through Resend
proxy.ts           route protection
lib/db/            Drizzle schema and the db client
migrations/        database migrations
scripts/           the local dev database
```

<!-- /single -->
## Auth

- Server components and pages: `await getUser()` from `lib/auth/server`. It returns the user or null.
- Server actions: wrap them in `action()` from `lib/action`. Signed-out calls are refused and you get `user`.
- Client components: `authClient` from `lib/auth/client`.
- Everything outside the auth and legal pages needs a session. Public pages are listed in `proxy.ts`.

## Conventions

Every feature follows the same shape — `app/(section)/[feature]/` with:

- `page.tsx` — server component (never `"use client"`), plus `loading.tsx` skeleton
- `service.ts` — `"use server"` file: reads, and mutations wrapped in `action()`
- `types.ts` — Zod schemas + inferred types
- `_components/` and `_hooks/` — co-located client components and form/mutation hooks

Forms always use the `Controlled*` molecules with a `use-[feature]` hook (react-hook-form + zodResolver) — never raw `register()`.

The full ruleset lives in `DESIGN.md` and the Claude Code skills in `.claude/skills/`, wired in via `CLAUDE.md` / `AGENTS.md`:

- `design-rules` — the enforced conventions (server components, no `useEffect`, skeletons, service/hook rules)
- `forms-and-services` — usage guide: the `Controlled*` form component reference, form/mutation hook templates, `service.ts`/`types.ts` patterns, full worked example
- `code-review` — review checklist for all of the above

## Adding shadcn components

```bash
cd apps/webapp && pnpm dlx shadcn@latest add <component>
```

`components.json` is already configured (style, aliases, Tailwind v4 CSS variables). Check new components against the radius scale in `DESIGN.md`.
