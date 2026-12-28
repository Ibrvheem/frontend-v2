"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import ControlledInput from "@/components/molecules/controlled-input";
import ControlledSelect from "@/components/molecules/controlled-select";
import ControlledTextarea from "@/components/molecules/controlled-textarea";
import { EmptyState, ErrorState } from "@/components/molecules/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-medium">{title}</h2>
      {children}
    </section>
  );
}

// every building block in one place, so you can see and feel them
export function ComponentGallery() {
  const form = useForm({ defaultValues: { title: "", size: "", notes: "" } });

  return (
    <div className="space-y-10">
      <Section title="Buttons">
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => toast.success("Saved")}>Save changes</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive" onClick={() => toast.error("Could not delete it")}>
            Delete
          </Button>
          <Button loading>Loading</Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Open dialog</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>A dialog</DialogTitle>
                <DialogDescription>For one short task that belongs to this page.</DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
        </div>
      </Section>

      <Section title="Form fields">
        <FormProvider {...form}>
          <div className="grid gap-4 sm:grid-cols-2">
            <ControlledInput name="title" label="Title" placeholder="Hover me" />
            <ControlledSelect
              name="size"
              label="Size"
              placeholder="Pick a size"
              values={[
                { name: "Small", value: "small" },
                { name: "Large", value: "large" },
              ]}
            />
            <ControlledTextarea name="notes" label="Notes" placeholder="Anything to add" optional />
          </div>
        </FormProvider>
      </Section>

      <Section title="Badges and switch">
        <div className="flex flex-wrap items-center gap-3">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Switch aria-label="Example switch" defaultChecked />
        </div>
      </Section>

      <Section title="A card you can open">
        <Link
          href="/home"
          className="block max-w-sm rounded-lg border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-sm"
        >
          <p className="font-medium">Card title</p>
          <p className="mt-1 text-xs text-muted-foreground">It lifts a little on hover</p>
        </Link>
      </Section>

      <Section title="Empty and error">
        <div className="grid gap-4 sm:grid-cols-2">
          <EmptyState title="Nothing here yet" description="Say what goes here, and how to add the first one.">
            <Button size="sm">Add the first one</Button>
          </EmptyState>
          <ErrorState message="We couldn't load this." onRetry={() => toast("Trying again")} />
        </div>
      </Section>
    </div>
  );
}
