# Next.js App Template

A reusable starter: a Next.js web app with a Postgres database, a light, token-based design system and strong conventions for forms, services and folder structure.

<!-- template -->
## Create a new project

```bash
npx github:Ibrvheem/frontend-v2 my-app --mono     # apps/webapp + packages/database
npx github:Ibrvheem/frontend-v2 my-app --single   # one plain Next.js app
```

Leave the flag out and it asks. It copies the template, sets the name, writes `.env`, installs packages and runs `git init`. Work on the template itself in the monorepo layout; the single app is generated from it.

<!-- /template -->
## Stack

<!-- mono -->
- **Turborepo + pnpm workspaces**
<!-- /mono -->
- **Next.js** (App Router) + React 19 + TypeScript
- **Tailwind CSS v4** + **shadcn/ui**
- **Drizzle + Postgres**
- **Better Auth**, set up on the server in `lib/auth/server.ts`
- **react-hook-form + Zod**, **Framer Motion**, **sonner**

## Getting started

```bash
pnpm install
cp -n apps/webapp/.env.example apps/webapp/.env   # then fill in the values
pnpm db:migrate
pnpm dev
```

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
  lib/api.ts         client for an external API
  proxy.ts           route protection
packages/database/   Drizzle schema, migrations and the db client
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
lib/api.ts         client for an external API
proxy.ts           route protection
lib/db/            Drizzle schema and the db client
migrations/        database migrations
```

<!-- /single -->
## Auth: pick one

The template ships with two auth setups that are not connected to each other:

- **External API (JWT cookies)**: what the auth pages, `proxy.ts`, `lib/auth.ts` and `lib/api.ts` use today. Needs `BASE_URL`.
- **Better Auth**: what `lib/action.ts`, `lib/auth/server.ts` and `/api/auth` use. Needs `DATABASE_URL` and the `BETTER_AUTH_*` values.

Signing in through the pages does not create a Better Auth session, so `action()` will treat that user as signed out. Choose one for your project and remove the other.

## Conventions

Every feature follows the same shape — `app/(section)/[feature]/` with:

- `page.tsx` — server component (never `"use client"`), plus `loading.tsx` skeleton
- `service.ts` — `"use server"` actions calling `api.*`, wrapped in try/catch
- `types.ts` — Zod schemas + inferred types
- `_components/` and `_hooks/` — co-located client components and form/mutation hooks

Forms always use the `Controlled*` molecules with a `use-[feature]` hook (react-hook-form + zodResolver) — never raw `register()`.

The full ruleset lives in `DESIGN.md` and the Claude Code skills in `.claude/skills/`, wired in via `CLAUDE.md` / `AGENTS.md`:

- `design-rules` — the enforced conventions (server components, no `useEffect`, skeletons, service/hook rules)
- `forms-and-services` — usage guide: the `Controlled*` form component reference, form/mutation hook templates, `lib/api` + `service.ts`/`types.ts` patterns, full worked example
- `code-review` — review checklist for all of the above

## External API contract

Only needed if you keep the external API. The client expects a backend that:

- Accepts `Authorization: Bearer <access_token>` and returns the envelope `{ success, status_code, message, data, meta? }`
- Exposes `auth/signin`, `auth/signup`, `auth/refresh`, `auth/logout`, email-OTP verification endpoints, `users/me`, and `storage/presign` (adjust the services under `app/(auth)/*/service.ts` to match yours)

Set `BASE_URL` in `apps/webapp/.env` to the backend origin.

## Adding shadcn components

```bash
cd apps/webapp && pnpm dlx shadcn@latest add <component>
```

`components.json` is already configured (style, aliases, Tailwind v4 CSS variables). Check new components against the radius scale in `DESIGN.md`.
