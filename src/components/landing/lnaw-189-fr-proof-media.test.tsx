import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { ProofCards } from "@/components/landing/ProofCards";
import { UseCases } from "@/components/landing/UseCases";
import { UseCaseLoopVisual } from "@/components/landing/visuals/UseCaseLoopVisual";
import {
  FR_PROOF_CARDS,
  FR_USE_CASE_LOOPS,
} from "@/components/media/fr-proof-media";
import { renderWithIntl } from "@/test/render";
import fr from "../../../messages/fr.json";

const reducedMotionState = { current: false as boolean | null };

vi.mock("framer-motion", async () => {
  const actual =
    await vi.importActual<typeof import("framer-motion")>("framer-motion");
  return {
    ...actual,
    useReducedMotion: () => reducedMotionState.current,
  };
});

function stubIntersectionObserver(intersecting: boolean) {
  class MockIntersectionObserver {
    constructor(private callback: IntersectionObserverCallback) {}
    observe(target: Element) {
      this.callback(
        [{ isIntersecting: intersecting, target } as IntersectionObserverEntry],
        this as unknown as IntersectionObserver
      );
    }
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
}

const copy = fr.home.useCases;
const proofs = fr.home.howItWorks.proofs;

describe("LNAW-189 FR use-case loops and proof cards", () => {
  beforeEach(() => {
    reducedMotionState.current = false;
    stubIntersectionObserver(true);
    HTMLMediaElement.prototype.play = vi.fn(function play(
      this: HTMLMediaElement
    ) {
      this.dispatchEvent(new Event("play"));
      return Promise.resolve();
    });
    HTMLMediaElement.prototype.pause = vi.fn(function pause(
      this: HTMLMediaElement
    ) {
      this.dispatchEvent(new Event("pause"));
    });
    HTMLMediaElement.prototype.load = vi.fn();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("ships every asset under public/", () => {
    const paths = [
      ...Object.values(FR_USE_CASE_LOOPS).flatMap((l) => [
        l.mp4Src,
        l.posterSrc,
      ]),
      ...Object.values(FR_PROOF_CARDS),
    ];
    for (const path of paths) {
      expect(existsSync(join(process.cwd(), "public", path)), path).toBe(true);
    }
  });

  it("embeds muted, looped, inline autoplay videos on FR use cases", async () => {
    const { container } = renderWithIntl(<UseCases />, { locale: "fr" });
    await act(async () => {});

    for (const [id, sources] of Object.entries(FR_USE_CASE_LOOPS)) {
      const figure = container.querySelector(
        `[data-use-case-loop="${id}"]`
      ) as HTMLElement;
      expect(figure).toHaveClass("aspect-square");
      const video = figure.querySelector("video") as HTMLVideoElement;
      expect(video.muted).toBe(true);
      expect(video.loop).toBe(true);
      expect(video.autoplay).toBe(true);
      expect(video).toHaveAttribute("playsinline");
      expect(video).toHaveAttribute("poster", sources.posterSrc);
      expect(video.querySelector("source")).toHaveAttribute(
        "src",
        sources.mp4Src
      );
    }
    expect(
      container.querySelector('[data-use-case-visual="condo"]')
    ).toBeNull();
  });

  it("does not load video before the block nears the viewport", async () => {
    stubIntersectionObserver(false);
    const { container } = renderWithIntl(
      <UseCaseLoopVisual loop="syndic" alt={copy.condo.videoAlt} />,
      { locale: "fr" }
    );
    await act(async () => {});
    expect(container.querySelector("video")).toBeNull();
    expect(screen.getByAltText(copy.condo.videoAlt)).toHaveAttribute(
      "loading",
      "lazy"
    );
  });

  it("renders the static poster only under reduced motion", async () => {
    reducedMotionState.current = true;
    const { container } = renderWithIntl(<UseCases />, { locale: "fr" });
    await act(async () => {});
    expect(container.querySelector("video")).toBeNull();
    expect(screen.getByAltText(copy.condo.videoAlt)).toHaveAttribute(
      "src",
      FR_USE_CASE_LOOPS.syndic.posterSrc
    );
    expect(screen.getByAltText(copy.invoices.videoAlt)).toHaveAttribute(
      "src",
      FR_USE_CASE_LOOPS.invoices.posterSrc
    );
  });

  it("server-renders a poster without a video", () => {
    const html = renderToString(
      <NextIntlClientProvider locale="fr" messages={fr}>
        <UseCaseLoopVisual loop="invoices" alt={copy.invoices.videoAlt} />
      </NextIntlClientProvider>
    );
    expect(html).toContain(FR_USE_CASE_LOOPS.invoices.posterSrc);
    expect(html).not.toMatch(/<video/i);
  });

  it("lets the user pause the loop", async () => {
    const user = userEvent.setup();
    renderWithIntl(
      <UseCaseLoopVisual loop="syndic" alt={copy.condo.videoAlt} />,
      { locale: "fr" }
    );
    await act(async () => {});
    await user.click(
      screen.getByRole("button", { name: fr.common.productLoop.pause })
    );
    expect(
      screen.getByRole("button", { name: fr.common.productLoop.play })
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("shows both proof cards in the FR how-it-works section", () => {
    const { container } = renderWithIntl(<HowItWorks />, { locale: "fr" });
    const cards = container.querySelector("#steps [data-proof-cards]");
    expect(cards).not.toBeNull();
    for (const id of ["template", "source"] as const) {
      const img = screen.getByAltText(proofs[id].alt);
      expect(decodeURIComponent(img.getAttribute("src") ?? "")).toContain(
        FR_PROOF_CARDS[id]
      );
      expect(
        screen.getByRole("heading", { level: 3, name: proofs[id].title })
      ).toBeInTheDocument();
    }
  });

  it("gates the Features proof cards on the FR locale", () => {
    const page = readFileSync(
      join(process.cwd(), "src/app/[locale]/features/page.tsx"),
      "utf8"
    );
    expect(page).toMatch(/hasFrProofMedia\(locale\) \? \([\s\S]*?<ProofCards/);
  });

  it("keeps the French assets off EN pages", async () => {
    const { container } = renderWithIntl(
      <>
        <HowItWorks />
        <UseCases />
        <ProofCards />
      </>
    );
    await act(async () => {});
    expect(container.innerHTML).not.toContain("fr-use-cases");
    expect(container.querySelector("[data-proof-cards]")).toBeNull();
    expect(container.querySelector("[data-use-case-loop]")).toBeNull();
  });
});
