"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { animateInMotionProps } from "@/components/ui/animate-in-props";

interface AnimateInProps extends HTMLMotionProps<"div"> {
  delay?: number;
  children: React.ReactNode;
}

export { animateInMotionProps } from "@/components/ui/animate-in-props";

/**
 * Scroll-reveal wrapper that cannot blank the page or trip React #418.
 *
 * Always mounts the same element type (`motion.div`). Opacity/transform
 * reveal props are enabled only after a post-paint effect — never on the
 * SSR or hydration render — so server HTML and the first client paint
 * cannot disagree (LNAW-119). Reduced-motion users stay on `initial: false`.
 *
 * Why not useSyncExternalStore(mounted)? Prod still reported #418 with that
 * gate (client snapshot can arm motion before the hydrate compare finishes).
 * useState(false) + post-paint rAF keeps the first client tree identical to SSR.
 */
export function AnimateIn({ children, delay = 0, className }: AnimateInProps) {
  const prefersReduced = useReducedMotion();
  const [motionReady, setMotionReady] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMotionReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const reduced = !motionReady || prefersReduced === true;
  const motionProps = animateInMotionProps(reduced, delay);

  return (
    <motion.div className={cn(className)} {...motionProps}>
      {children}
    </motion.div>
  );
}
