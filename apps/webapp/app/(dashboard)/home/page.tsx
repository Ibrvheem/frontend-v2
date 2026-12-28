import { PageWrapper } from "@/components/molecules/page-wrapper";
import { PillTabs } from "@/components/molecules/pill-tabs";
import { StaggerItem, StaggerReveal } from "@/components/motion/stagger-reveal";
import { ComponentGallery } from "./_components/component-gallery";

// Starter page. Replace it with your app's real home and delete _components/component-gallery.
const STEPS = [
  {
    title: "Name it",
    file: "lib/config.ts",
    text: "The app name, description and company, used across every page.",
  },
  {
    title: "Pick your grey",
    file: "app/globals.css",
    text: "Change --hue and --tint once, and light and dark both follow.",
  },
  {
    title: "Build a feature",
    file: "app/(dashboard)/[feature]",
    text: "A page, a service, types, and the components and hooks beside them.",
  },
];

export default function HomePage() {
  return (
    <PageWrapper title="Home">
      <PillTabs
        tabs={[
          {
            value: "start",
            label: "Get started",
            content: (
              <StaggerReveal className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {STEPS.map(({ title, file, text }) => (
                  <StaggerItem key={title} className="rounded-lg border bg-card p-5">
                    <h2 className="font-medium">{title}</h2>
                    <p className="mt-1 font-mono text-xs break-words text-muted-foreground">{file}</p>
                    <p className="mt-5 text-sm text-muted-foreground">{text}</p>
                  </StaggerItem>
                ))}
              </StaggerReveal>
            ),
          },
          { value: "components", label: "Components", content: <ComponentGallery /> },
        ]}
      />
    </PageWrapper>
  );
}
