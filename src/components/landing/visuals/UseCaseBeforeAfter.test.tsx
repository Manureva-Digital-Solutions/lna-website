import { describe, expect, it, vi, beforeEach } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderWithIntl } from "@/test/render";
import en from "../../../../messages/en.json";
import fr from "../../../../messages/fr.json";
import { UseCaseBeforeAfter } from "@/components/landing/visuals/UseCaseBeforeAfter";
import { UseCases } from "@/components/landing/UseCases";

vi.mock("framer-motion", async () => {
  const actual =
    await vi.importActual<typeof import("framer-motion")>("framer-motion");
  return {
    ...actual,
    useReducedMotion: () => true,
  };
});

describe("UseCaseBeforeAfter (LNAW-127)", () => {
  beforeEach(() => {
    class MockIntersectionObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    }
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  });

  it("renders FR/EN aria-labels and locale-aware ADP formats", () => {
    const { unmount } = renderWithIntl(<UseCaseBeforeAfter useCase="adp" />);
    expect(
      screen.getByRole("img", { name: en.home.useCases.adp.visualLabel })
    ).toBeInTheDocument();
    expect(screen.getAllByText("0.34%").length).toBeGreaterThanOrEqual(2);
    unmount();

    renderWithIntl(<UseCaseBeforeAfter useCase="adp" />, { locale: "fr" });
    expect(
      screen.getByRole("img", { name: fr.home.useCases.adp.visualLabel })
    ).toBeInTheDocument();
    expect(screen.getAllByText("0,34 %").length).toBeGreaterThanOrEqual(2);
  });

  it("renders health and condo fictional fields without review cues", () => {
    const { unmount } = renderWithIntl(<UseCaseBeforeAfter useCase="health" />);
    expect(
      screen.getAllByText(en.home.useCases.health.rowHospital).length
    ).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("Clarté Santé").length).toBeGreaterThanOrEqual(
      1
    );
    unmount();

    renderWithIntl(<UseCaseBeforeAfter useCase="condo" />, { locale: "fr" });
    expect(
      screen.getAllByText(fr.home.useCases.condo.rowKey).length
    ).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("120/1000").length).toBeGreaterThanOrEqual(2);
  });

  it("keeps card titles/descriptions and mounts three visuals in UseCases", () => {
    renderWithIntl(<UseCases />);
    const band = document.querySelector("[data-use-cases]") as HTMLElement;
    expect(within(band).getAllByRole("article")).toHaveLength(3);
    expect(band.querySelectorAll("[data-use-case-visual]")).toHaveLength(3);
    expect(
      within(band).getByRole("heading", { name: en.home.useCases.adp.title })
    ).toBeInTheDocument();
    expect(
      within(band).getByText(en.home.useCases.adp.description)
    ).toBeInTheDocument();
    expect(
      band.className + within(band).getAllByRole("article")[0].className
    ).toMatch(/max-h-\[520px\]/);
  });

  it("ships no confidence/review wording in use-case visual copy", () => {
    const blob =
      JSON.stringify(en.home.useCases) + JSON.stringify(fr.home.useCases);
    expect(blob).not.toMatch(/confidence|fiabilité|\[REVIEW\]|à vérifier/i);
  });

  it("keeps full condo sheet text and relaxes fixed row height below sm (@390)", () => {
    const { container } = renderWithIntl(
      <UseCaseBeforeAfter useCase="condo" />,
      { locale: "fr" }
    );
    expect(
      screen.getAllByText("Entretien parties communes").length
    ).toBeGreaterThanOrEqual(2);
    expect(
      screen.getAllByText("Résidence des Pins").length
    ).toBeGreaterThanOrEqual(1);
    const grid = container.querySelector(
      "[data-use-case-visual='condo'] .border-0"
    ) as HTMLElement;
    expect(grid.className).toMatch(/max-sm:\[&_tbody_tr\]:h-auto/);
    expect(grid.className).toMatch(/sm:\[&_tbody_tr\]:h-\[28px\]/);
  });

  it("stacks panels below sm so FR Hospitalisation stays clear (@390)", () => {
    const { container, unmount } = renderWithIntl(
      <UseCaseBeforeAfter useCase="health" />,
      { locale: "fr" }
    );
    const root = container.querySelector(
      "[data-use-case-visual='health']"
    ) as HTMLElement;
    expect(root.className).toMatch(/grid-cols-1/);
    expect(root.className).toMatch(/sm:grid-cols-2/);
    expect(
      screen.getAllByText(fr.home.useCases.health.rowHospital).length
    ).toBeGreaterThanOrEqual(2);
    // Amounts stay on one line (no mid-euro wrap into the next field).
    const amounts = [...root.querySelectorAll("li span:last-child")];
    for (const el of amounts) {
      expect(el.className).toMatch(/whitespace-nowrap/);
      expect(el.className).toMatch(/shrink-0/);
    }
    unmount();
  });
});
