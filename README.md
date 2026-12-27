# Next.js App Template

A reusable starter: a Next.js web app with a Postgres database, a light, token-based design system and strong conventions for forms, services and folder structure.

<!-- template -->
## Create a new project

```bash
npx github:Ibrvheem/frontend-v2 my-app --mono     # apps/webapp + packages/database
npx github:Ibrvheem/frontend-v2 my-app --single   # one plain Next.js app
```

Then `cd my-app && pnpm dev`. Sign up works right away, with nothing to fill in.

Leave the flag out and it asks. It copies the template, sets the name, writes `.env`, installs packages and runs `git init`. Work on the template itself in the monorepo layout; the single app is generated from it.

<!-- /template -->
## Stack

<!-- mono -->
- **Turborepo + pnpm workspaces**
<!-- /mono -->
- **Next.js** (App Router) + React 19 + TypeScript
- **Tailwind CSS v4** + **shadcn/ui**
- **Drizzle + Postgres**
- **Better Auth**: sign up, email codes, sign in, password reset
- **react-hook-form + Zod**, **Framer Motion**, **sonner**

## Getting started

```bash
pnpm install
cp -n apps/webapp/.env.example apps/webapp/.env   # then set BETTER_AUTH_SECRET
pnpm dev
```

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

## Make it yours

1. `package.json`: change `name`.
2. `apps/webapp/lib/config.ts`: app name, description and company.
3. `apps/webapp/app/globals.css`: `--brand` and `--brand-text`.
4. `apps/webapp/app/icon.svg`: your icon.
5. `apps/webapp/app/(legal)`: replace the placeholder policies.
6. `DESIGN.md`: adjust the rules to your product.

## Structure

<!-- mono -->
```
apps/webapp/
  app/(auth)/        sign-in, sign-up, email verification, password reset
  app/(dashboard)/   signed-in app: sidebar and header in layout.tsx
  app/(legal)/       policy placeholders
  components/ui/     shadcn components
  components/molecules/  Controlled* form fields, OTP input, pagination, dropzone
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
app/(dashboard)/   signed-in app: sidebar and header in layout.tsx
app/(legal)/       policy placeholders
components/ui/     shadcn components
components/molecules/  Controlled* form fields, OTP input, pagination, dropzone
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
