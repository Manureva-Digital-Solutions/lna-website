import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { afterEach, vi } from "vitest";

/** Mutable pathname for tests that simulate App Router navigations (LNAW-169). */
export const navigationMocks = {
  pathname: "/",
};

afterEach(() => {
  cleanup();
  navigationMocks.pathname = "/";
});

vi.mock("@/i18n/navigation", () => ({
  Link: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: ReactNode;
  } & AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  usePathname: () => navigationMocks.pathname,
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));

vi.mock("@/components/ui/animate-in", () => ({
  AnimateIn: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
