import { APP_NAME } from "@/lib/config";

// Side panel for sign-in and sign-up. Replace the headline, copy and highlights.
const HIGHLIGHTS = [
  "First product highlight",
  "Second product highlight",
  "Third product highlight",
];

export function VisualPanel() {
  return (
    <div className="hidden flex-col justify-between border-r border-border bg-card p-12 md:flex">
      <p className="text-lg font-semibold">{APP_NAME}</p>
      <div className="space-y-4">
        <h2 className="text-3xl font-semibold">Your headline goes here</h2>
        <p className="max-w-prose text-sm text-muted-foreground">
          A sentence or two about what your product does and why people should sign up for it.
        </p>
      </div>
      <ul className="divide-y divide-border border-y border-border">
        {HIGHLIGHTS.map((item) => (
          <li key={item} className="py-3 text-sm text-muted-foreground">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
