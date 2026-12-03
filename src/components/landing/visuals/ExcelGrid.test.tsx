import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ExcelGrid } from "@/components/landing/visuals/ExcelGrid";

describe("ExcelGrid", () => {
  it("renders the required caption and has no hardcoded filename fallback", () => {
    const source = readFileSync(resolve(__dirname, "ExcelGrid.tsx"), "utf8");
    expect(source).not.toMatch(/comparison-adp\.xlsx|comparatif-adp\.xlsx/);
    expect(source).not.toMatch(/caption\s*\?\?/);
    expect(source).toMatch(/caption:\s*string/);

    render(
      <ExcelGrid
        columns={["Guarantee", "Generali"]}
        rows={[{ label: "Rate", values: ["0.34%"] }]}
        caption="comparison-adp.xlsx"
      />
    );
    expect(screen.getByText("comparison-adp.xlsx")).toBeInTheDocument();
  });

  it("gives compact tables a wider label column and even issuer columns", () => {
    const { container } = render(
      <ExcelGrid
        columns={["Guarantee", "Lumina", "Atelier", "Rive Prévoyance"]}
        rows={[{ label: "Rate", values: ["0.34%", "0.29%", "0.41%"] }]}
        caption="comparison-adp.xlsx"
        compact="narrow"
      />
    );
    const cols = [...container.querySelectorAll("colgroup col")];
    expect(cols).toHaveLength(4);
    expect((cols[0] as HTMLElement).style.width).toBe("30%");
    expect((cols[1] as HTMLElement).style.width).toBe(`${70 / 3}%`);
    expect((cols[2] as HTMLElement).style.width).toBe(`${70 / 3}%`);
    expect((cols[3] as HTMLElement).style.width).toBe(`${70 / 3}%`);
  });

  it("lets compact value cells wrap below sm so long condo text stays visible @390", () => {
    const { container } = render(
      <ExcelGrid
        columns={["Poste", "Résidence des Pins"]}
        rows={[
          {
            label: "Poste",
            values: ["Entretien parties communes"],
          },
        ]}
        caption="charges.xlsx"
        compact
        hideCaption
      />
    );
    expect(screen.getByText("Entretien parties communes")).toBeInTheDocument();
    expect(screen.getByText("Résidence des Pins")).toBeInTheDocument();
    const valueTd = container.querySelector("tbody td") as HTMLElement;
    expect(valueTd.className).toMatch(/whitespace-normal/);
    expect(valueTd.className).toMatch(/sm:whitespace-nowrap/);
  });
});
