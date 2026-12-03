import { cn } from "@/lib/utils";

interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  as?: React.ElementType;
}

/**
 * LNAW-151 — Carbon vertical rhythm:
 * padding-block 2.5rem (40) mobile / 4rem (64) desktop.
 * Was py-16 md:py-24 (64/96).
 */
export function Section({
  className,
  as: Comp = "section",
  ...props
}: SectionProps) {
  return <Comp className={cn("w-full py-10 md:py-16", className)} {...props} />;
}
