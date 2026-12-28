# Design system

The UI is quiet and monochrome: one family of greys, clear type, and small, quick motion. If a screen breaks a rule here, fix the screen. If a rule is wrong, change it here first, then the code.

The Components tab on the starter home page shows every building block live.

## 1. Colour

Every grey is mixed from two values in `app/globals.css`: `--hue` and `--tint`. Change them once and both themes follow.

Only use tokens. Never raw Tailwind colours (`bg-blue-500`, `text-gray-600`) and never hex in components.

| Token | Use it for |
|---|---|
| `background` / `foreground` | The page and its main text |
| `card` | Cards and panels |
| `popover` | Menus, selects, toasts |
| `primary` | The main button. Near-black in light, near-white in dark |
| `secondary`, `accent`, `muted` | Quiet fills: avatars, hover, active nav, skeletons |
| `muted-foreground` | Secondary text, labels, hints |
| `field` | The fill of inputs, textareas and selects |
| `border`, `input`, `ring` | Lines, field edges, focus |
| `destructive` / `success` / `warning` | Status only, never decoration |

- One filled `primary` button per screen or section.
- For a brand colour, change `--primary` and `--primary-foreground` in both themes. Don't add colour anywhere else.
- Status backgrounds are soft: `border-destructive/30 bg-destructive/5 text-destructive`.
- Check every screen in light and dark. The theme follows the system until the user picks one in the account menu.

## 2. Type

Geist everywhere, Geist Mono for code, file names and IDs. Both are set in `app/layout.tsx`.

| Role | Classes |
|---|---|
| Page title | `text-xl font-semibold tracking-tight` |
| Full-page message (404, error) | `text-2xl font-semibold tracking-tight` |
| Card title | `font-medium` |
| Body | `text-sm` |
| Meta, hints, counts | `text-xs text-muted-foreground` |

- Numbers that change or line up use `tabular-nums`.
- Sentence case everywhere. No all caps.
- Links inside text: `text-foreground underline underline-offset-4`.

## 3. Layout

- App pages sit in a `max-w-5xl` column under a sticky 56px top bar. Add pages to the nav in `components/nav-links.tsx`.
- Wrap each page in `PageWrapper`: the title on the left, its main action on the right.
- Forms and login screens are one left-aligned column, `max-w-sm`.
- Sections are `space-y-6` apart. Grids use `gap-4`.
- Use Tailwind spacing steps, not arbitrary values. Everything works at 375px wide.

## 4. Shape and depth

- `rounded-lg` for cards, dialogs and dashed boxes. `rounded-md` for buttons, fields, menus and badges. `rounded-full` for avatars and switches only.
- A container with a border is never square.
- Cards are flat: `rounded-lg border bg-card p-5`. Shadows are for things that float, plus `shadow-xs` on buttons.
- No gradients or glows, except the hover edge built into `Input`.

## 5. Components

Build from `components/ui` and `components/molecules`. If a variant is missing, add it to the component instead of restyling it in place.

- **Buttons**: `default` for the main action, `outline` for the second, `ghost` in toolbars, `destructive` for deleting. Labels are verbs: "Save changes".
- **Fields**: always the `Controlled*` components. Label above, hint and error below. A placeholder is an example, never the label.
- **Tabs**: `PillTabs`.
- **Icons**: text first. Add an icon only when its meaning is obvious or the project owner asked for it, from lucide, with an `aria-label` if it has no text.

A card you can click:

```tsx
<Link className="block rounded-lg border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-sm">
```

## 6. Motion

Motion shows that something arrived, moved or responded. It is short, and it never makes people wait.

| Moment | How |
|---|---|
| A screen or block arrives | `FadeIn`: fade and 8px rise, 250ms |
| A grid or list arrives | `StaggerReveal` + `StaggerItem`: 60ms apart, 12px rise, 300ms |
| A highlight moves between options | `layoutId` with `PILL_SPRING` |
| An empty state appears | `EmptyState`: a small spring. The only bounce besides the pill |
| Tab content changes | 200ms fade, already in `PillTabs` |
| A button is pressed | `active:scale-[0.98]`, already in `Button` |
| A card you can click is hovered | 2px lift, 200ms |

- Use `EASE_OUT` in Framer Motion or `ease-out-strong` in CSS. Never `ease-in` for something arriving.
- Animate `opacity` and `transform`, not size or position.
- No loops except spinners and skeletons. No parallax, no scroll effects inside the app.
- Reduced motion is handled in `app/providers.tsx` and `globals.css`. Don't work around it.

## 7. Every state is designed

- **Loading**: a `Skeleton` in the shape of the real layout.
- **Empty**: `EmptyState` with one sentence and the one action that fills it.
- **Error**: `ErrorState` with plain words and a way to try again. Never a raw error.
- **Success**: a toast.

## 8. Words

- Plain, short and friendly. Say what things do for the user, not what we call them inside.
- No emojis and no em dashes.
- Say what went wrong and what to do next.

## 9. Accessibility

- Text contrast is at least 4.5:1. Keep `muted-foreground` as it is or darker in light mode, lighter in dark.
- Everything works with a keyboard and shows a focus ring.
- Every field has a label, every icon-only button an `aria-label`, every image an `alt`.
