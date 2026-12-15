"use client";

import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { useHasMounted } from "@/lib/use-has-mounted";
import { animateInMotionProps } from "@/components/ui/animate-in-props";

interface AnimateInProps extends HTMLMotionProps<"div"> {
  delay?: number;
  children: React.ReactNode;
}

export { animateInMotionProps } from "@/components/ui/animate-in-props";

/**
 * Scroll-reveal wrapper that cannot blank the page or trip React #418.
 *
 * Always mounts the same element type (`motion.div`). Until after hydration,
 * motion props use the reduced-motion config (`initial: false`) so the server
 * HTML and the hydrating client never disagree on opacity/transform inline
 * styles. After mount, real scroll-reveal props apply when motion is allowed.
 */
export function AnimateIn({ children, delay = 0, className }: AnimateInProps) {
  const prefersReduced = useReducedMotion();
  const mounted = useHasMounted();

  // Pre-hydration + reduced motion → no opacity/transform inline styles.
  // Post-mount with motion allowed → scroll reveal (opacity/y).
  const reduced = !mounted || prefersReduced === true;
  const motionProps = animateInMotionProps(reduced, delay);

  return (
    <motion.div className={cn(className)} {...motionProps}>
      {children}
    </motion.div>
  );
}
