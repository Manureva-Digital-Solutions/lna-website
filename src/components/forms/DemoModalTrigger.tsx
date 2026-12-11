"use client";

import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { openDemoModal } from "./DemoRequestModal";

type DemoModalTriggerProps = Omit<ComponentProps<typeof Button>, "type"> & {
  children: React.ReactNode;
};

/** LNAW-164 — opens the layout-level DemoRequestModal via custom event. */
export function DemoModalTrigger({
  className,
  children,
  variant = "outline",
  size = "lg",
  onClick,
  ...props
}: DemoModalTriggerProps) {
  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      className={cn("cursor-pointer", className)}
      onClick={(event) => {
        onClick?.(event);
        openDemoModal();
      }}
      {...props}
    >
      {children}
    </Button>
  );
}
