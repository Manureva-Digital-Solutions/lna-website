"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { DemoRequestForm } from "./DemoRequestForm";

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function DemoRequestModal() {
  const t = useTranslations("demoForm");
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const [open, setOpen] = useState(false);
  // Path where the modal was opened — layout survives App Router navigations.
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  // Close when the route changes (back/forward / Link) without an effect setState (LNAW-169).
  if (open && openedPath !== null && openedPath !== pathname) {
    setOpen(false);
    setOpenedPath(null);
  }

  const close = useCallback(() => {
    setOpen(false);
    setOpenedPath(null);
  }, []);

  useEffect(() => {
    function handler(e: CustomEvent) {
      if (e.detail === "open-demo-modal") {
        previouslyFocusedRef.current =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        setOpenedPath(pathnameRef.current);
        setOpen(true);
      }
    }
    window.addEventListener(
      "open-demo-modal" as string,
      handler as EventListener
    );
    return () =>
      window.removeEventListener(
        "open-demo-modal" as string,
        handler as EventListener
      );
  }, []);

  useEffect(() => {
    if (!open) return;

    document.body.style.overflow = "hidden";

    const dialog = dialogRef.current;
    const focusables = () =>
      dialog
        ? (Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
            (el) => !el.hasAttribute("disabled") && el.tabIndex !== -1
          ) as HTMLElement[])
        : [];

    // Move focus into the dialog once it mounts.
    const first = focusables()[0];
    (first ?? dialog)?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab" || !dialog) return;

      const items = focusables();
      if (items.length === 0) {
        e.preventDefault();
        dialog.focus();
        return;
      }

      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      const active = document.activeElement;
      const focusInside = active instanceof Node && dialog.contains(active);

      // Disabled submit (and success remount) can drop focus to <body>.
      // Reclaim Tab into the dialog instead of leaking to page CTAs.
      if (!focusInside) {
        e.preventDefault();
        (e.shiftKey ? lastEl : firstEl).focus();
        return;
      }

      if (e.shiftKey) {
        if (active === firstEl || active === dialog) {
          e.preventDefault();
          lastEl.focus();
        }
      } else if (active === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      const prev = previouslyFocusedRef.current;
      previouslyFocusedRef.current = null;
      // Skip focus restore when the trigger unmounted with the prior route.
      if (prev?.isConnected) prev.focus();
    };
  }, [open, close]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={close}
        aria-hidden="true"
      />
      {/* Modal — scrollable on short / landscape viewports with body scroll lock */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={t("heading")}
        tabIndex={-1}
        className="bg-card border-border relative z-10 max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-none border p-6 shadow-none sm:p-8"
      >
        <DemoRequestForm isModal onClose={close} />
      </div>
    </div>
  );
}

/** Call this to open the demo modal from anywhere */
export function openDemoModal() {
  window.dispatchEvent(
    new CustomEvent("open-demo-modal", { detail: "open-demo-modal" })
  );
}
