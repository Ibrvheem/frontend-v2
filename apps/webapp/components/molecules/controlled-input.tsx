"use client";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { EyeIcon, EyeOff } from "lucide-react";
import Link from "next/link";
import React, { type ReactNode, useState } from "react";

export default function ControlledInput({
  name,
  label,
  className,
  inputClassName,
  labelClassName,
  placeholder,
  description,
  optional,
  disabled = false,
  type = "text",
  showEyeIcon,
  readOnly = false,
  onKeyDown,
  onChange,
  min,
  icon,
  rightLink,
  rightAddon,
  autoComplete,
}: {
  name: string;
  label?: string;
  className?: string;
  inputClassName?: string;
  labelClassName?: string;
  placeholder?: string;
  description?: string;
  optional?: boolean;
  disabled?: boolean;
  type?: string;
  showEyeIcon?: boolean;
  readOnly?: boolean;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  min?: number;
  /** Optional left icon rendered inside the input at 14px inset */
  icon?: ReactNode;
  /** Optional right-aligned link rendered in the label row */
  rightLink?: { label: string; href: string };
  /** Optional decorative element rendered inside the input on the right */
  rightAddon?: ReactNode;
  autoComplete?: string;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const EyeToggle = showPassword ? EyeOff : EyeIcon;

  return (
    <FormField
      name={name}
      render={({ field }) => (
        <FormItem>
          {(label || rightLink) && (
            <div className="flex items-center justify-between">
              {label && (
                <FormLabel className={cn("text-sm font-medium", labelClassName)}>
                  {label}{" "}
                  {optional && (
                    <span className="text-xs font-normal text-muted-foreground">(optional)</span>
                  )}
                </FormLabel>
              )}
              {rightLink && (
                <Link
                  href={rightLink.href}
                  className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  {rightLink.label}
                </Link>
              )}
            </div>
          )}
          <div className="relative">
            {icon && (
              <span className="pointer-events-none absolute top-1/2 left-3.5 z-10 flex -translate-y-1/2 text-muted-foreground">
                {icon}
              </span>
            )}
            <FormControl>
              <Input
                readOnly={readOnly}
                className={cn(
                  icon && "pl-10",
                  (showEyeIcon || rightAddon) && "pr-10",
                  inputClassName,
                  className,
                )}
                disabled={disabled}
                placeholder={placeholder}
                min={min}
                autoComplete={autoComplete}
                type={showPassword ? "text" : type}
                {...field}
                value={field.value ?? ""}
                onChange={(event) => {
                  const value = event.target.value;
                  onChange?.(event);
                  if (type === "number") {
                    field.onChange(value === "" ? "" : Number(value));
                  } else {
                    field.onChange(value);
                  }
                }}
                onKeyDown={onKeyDown}
              />
            </FormControl>
            {rightAddon && !showEyeIcon && (
              <span className="pointer-events-none absolute top-1/2 right-3 flex -translate-y-1/2">
                {rightAddon}
              </span>
            )}
            {showEyeIcon && (
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <EyeToggle className="size-4" />
              </button>
            )}
          </div>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
