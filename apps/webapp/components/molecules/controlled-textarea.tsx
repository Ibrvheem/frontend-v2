"use client";

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";

export default function ControlledTextarea({
  name,
  label,
  className,
  placeholder,
  description,
  optional,
  disabled = false,
  readOnly = false,
}: {
  name: string;
  label?: string;
  className?: string;
  placeholder?: string;
  description?: string;
  optional?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
}) {
  return (
    <FormField
      name={name}
      render={({ field }) => (
        <FormItem>
          {label && (
            <FormLabel className="text-sm font-medium">
              {label}{" "}
              {optional && (
                <span className="text-xs font-normal text-muted-foreground">(optional)</span>
              )}
            </FormLabel>
          )}
          <FormControl>
            <Textarea
              className={className}
              placeholder={placeholder}
              disabled={disabled}
              readOnly={readOnly}
              {...field}
              value={field.value ?? ""}
            />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
