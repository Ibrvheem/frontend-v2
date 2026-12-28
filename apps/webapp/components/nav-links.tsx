"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { PILL_SPRING } from "@/components/motion/springs";
import { cn } from "@/lib/utils";

// add your app's pages here
const LINKS = [{ label: "Home", href: "/home" }];

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="flex min-w-0 gap-1 overflow-x-auto">
      {LINKS.map(({ label, href }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative rounded-md px-3 py-1.5 text-sm transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
              active ? "text-foreground" : "text-muted-foreground",
            )}
          >
            {active && (
              <motion.span
                layoutId="nav-pill"
                transition={PILL_SPRING}
                className="absolute inset-0 rounded-md bg-accent"
              />
            )}
            <span className="relative">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
