import { act, screen, within } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { UseCases } from "@/components/landing/UseCases";
import { HeroLoopVisual } from "@/components/landing/visuals/HeroLoopVisual";
import { Footer } from "@/components/layout/footer";
import { renderWithIntl } from "@/test/render";
import en from "../../../messages/en.json";
import fr from "../../../messages/fr.json";

beforeAll(() => {
  HTMLMediaElement.prototype.play = vi.fn(() => Promise.resolve());
  HTMLMediaElement.prototype.pause = vi.fn();
  // LNAW-157 deferred load() — silence jsdom "Not implemented" noise.
  HTMLMediaElement.prototype.load = vi.fn();
});

vi.mock("next/image", () => ({
  default: ({
    alt,
    ...props
  }: {
    alt: string;
    src: string;
    width: number;
    height: number;
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} {...props} />
  ),
}));

/**
 * LNAW-95 — lock frozen copy, Gilbert labels, and LNA-252 locale formats.
 */
describe("LNAW-95 localisation", () => {
  it("uses locale-specific Excel filenames from i18n (no cross-locale chrome)", () => {
    // EN must not show the FR mockup name; ExcelGrid requires caption from callers.
    expect(en.home.hero.excel.filename).toBe("comparison-adp.xlsx");
    expect(fr.home.hero.excel.filename).toBe("comparatif-adp.xlsx");
  });

  it("reuses the steps heading as the hero ghost CTA (Gilbert)", () => {
    expect(en.home.howItWorks.heading).toBe(
      "Three steps, the same as in the app"
    );
    expect(fr.home.howItWorks.heading).toBe(
      "Trois étapes, les mêmes que dans l'application"
    );

    renderWithIntl(<Hero />);
    // Ghost CTA is a real anchor to #steps — link semantics, no role="button".
    const stepsCta = screen.getByRole("link", {
      name: en.home.howItWorks.heading,
    });
    expect(stepsCta).toHaveAttribute("href", "#steps");
    expect(stepsCta).not.toHaveAttribute("role", "button");
  });

  it("renders mono 01–03 on steps and use cases (Gilbert)", () => {
    renderWithIntl(
      <>
        <HowItWorks />
        <UseCases />
      </>
    );

    const steps = document.querySelector("#steps") as HTMLElement;
    const cases = document.querySelector("[data-use-cases]") as HTMLElement;
    for (const n of ["01", "02", "03"]) {
      // Steps numbers are sr-only (prefixed on the h3); use-cases stay visible mono.
      expect(
        within(steps).getByText(new RegExp(`^${n}\\b`))
      ).toBeInTheDocument();
      expect(within(cases).getByText(n)).toBeInTheDocument();
    }
  });

  it("keeps Cookie settings / Gérer les cookies footer labels (Gilbert)", () => {
    expect(en.footer.cookieSettings).toBe("Cookie settings");
    expect(fr.footer.cookieSettings).toBe("Gérer les cookies");

    const { unmount } = renderWithIntl(<Footer />);
    expect(
      screen.getByRole("button", { name: en.footer.cookieSettings })
    ).toBeInTheDocument();
    unmount();

    renderWithIntl(<Footer />, { locale: "fr" });
    expect(
      screen.getByRole("button", { name: fr.footer.cookieSettings })
    ).toBeInTheDocument();
  });

  it("uses Gilbert LNAW-124 step 3 and fields band wording in both locales", () => {
    expect(en.home.howItWorks.download.label).toBe("Download your Excel");
    expect(en.home.howItWorks.download.description).toBe(
      "Get your file, filled in and ready to use."
    );
    expect(fr.home.howItWorks.download.label).toBe("Télécharger votre Excel");
    expect(fr.home.howItWorks.download.description).toBe(
      "Récupérez votre fichier, rempli, prêt à l'emploi."
    );
    expect(en.home.bands.fields.heading).toBe("Every field in its place");
    expect(fr.home.bands.fields.heading).toBe("Chaque champ à sa place");
    expect(en.home.bands.validation.heading).toBe("An Excel ready to share");
    expect(fr.home.bands.validation.heading).toBe("Un Excel prêt à partager");

    renderWithIntl(<HowItWorks />);
    // Step labels are sr-only (burned into the revised steps loop on-screen).
    expect(
      screen.getByRole("heading", {
        name: new RegExp(en.home.howItWorks.download.label),
      })
    ).toBeInTheDocument();
  });

  it("serves locale hero loop media for EN vs FR (LNAW-157)", async () => {
    const flushIoFallback = async () => {
      // HeroLoopVisual latches sources via rAF when IntersectionObserver is missing.
      await act(async () => {
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => resolve());
        });
      });
    };

    const { container: enRoot, unmount } = renderWithIntl(<HeroLoopVisual />);
    await flushIoFallback();
    expect(enRoot.querySelector("source")?.getAttribute("src")).toContain(
      "lna-hero-loop-v3-en"
    );
    expect(en.home.hero.excel.filename).toBe("comparison-adp.xlsx");
    unmount();

    const { container: frRoot } = renderWithIntl(<HeroLoopVisual />, {
      locale: "fr",
    });
    await flushIoFallback();
    expect(frRoot.querySelector("source")?.getAttribute("src")).toContain(
      "lna-hero-loop-v3-fr"
    );
    expect(fr.home.hero.excel.filename).toBe("comparatif-adp.xlsx");
    expect(fr.home.hero.visual.videoAlt).toMatch(/Démonstration illustrative/);
  });

  it("keeps FR Excel ribbon chrome strings off EN message packs", () => {
    expect(en.home.hero.excel.tabFile).toBe("File");
    expect(fr.home.hero.excel.tabFile).toBe("Fichier");
    expect(en.home.hero.excel.sheet).toBe("Sheet1");
    expect(fr.home.hero.excel.sheet).toBe("Feuil1");
  });
});
