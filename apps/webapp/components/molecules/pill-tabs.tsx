"use client";

import { useId, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { PILL_SPRING } from "@/components/motion/springs";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface PillTabsProps {
  tabs: { value: string; label: string; content: ReactNode }[];
}

// tabs with one highlight that glides to the active tab
export function PillTabs({ tabs }: PillTabsProps) {
  const [active, setActive] = useState(tabs[0]?.value);
  const id = useId(); // keeps two sets of tabs on one page apart

  return (
    <Tabs value={active} onValueChange={setActive}>
      <TabsList>
        {tabs.map(({ value, label }) => (
          <TabsTrigger
            key={value}
            value={value}
            // the moving span below draws the highlight instead
            className="data-[state=active]:bg-transparent! data-[state=active]:shadow-none! dark:data-[state=active]:border-transparent!"
          >
            {active === value && (
              <motion.span
                layoutId={id}
                transition={PILL_SPRING}
                className="absolute inset-0 rounded-md bg-background shadow-sm dark:border dark:border-input dark:bg-input/30"
              />
            )}
            <span className="relative z-10">{label}</span>
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map(({ value, content }) => (
        <TabsContent
          key={value}
          value={value}
          className="mt-4 opacity-100 transition-opacity duration-200 ease-out starting:opacity-0"
        >
          {content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
