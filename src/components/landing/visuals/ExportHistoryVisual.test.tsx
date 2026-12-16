import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { ExportHistoryVisual } from "@/components/landing/visuals/ExportHistoryVisual";
import {
  DEMO_EXPORT_HISTORY,
  DEMO_EXPORT_HISTORY_TIME_ZONE,
  formatDemoExportWhen,
} from "@/components/landing/visuals/export-history-data";
import { renderWithIntl } from "@/test/render";
import en from "../../../../messages/en.json";
import fr from "../../../../messages/fr.json";

describe("ExportHistoryVisual (LNAW-128)", () => {
  it("formats When labels in a fixed UTC timeZone (LNAW-119)", () => {
    expect(DEMO_EXPORT_HISTORY_TIME_ZONE).toBe("UTC");
    const enLabel = formatDemoExportWhen(DEMO_EXPORT_HISTORY[0].at, "en");
    const frLabel = formatDemoExportWhen(DEMO_EXPORT_HISTORY[0].at, "fr");
    expect(enLabel).toBe(
      new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "UTC",
      }).format(new Date(DEMO_EXPORT_HISTORY[0].at))
    );
    expect(frLabel).toBe(
      new Intl.DateTimeFormat("fr", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "UTC",
      }).format(new Date(DEMO_EXPORT_HISTORY[0].at))
    );
    // Without a fixed zone, IST would shift the clock and hydrate differently.
    const istShifted = new Intl.DateTimeFormat("en", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    }).format(new Date(DEMO_EXPORT_HISTORY[0].at));
    expect(enLabel).not.toBe(istShifted);
  });

  it("SSR When labels match the fixed-zone formatter (no local TZ drift)", () => {
    const html = renderToString(
      <NextIntlClientProvider locale="en" messages={en}>
        <ExportHistoryVisual />
      </NextIntlClientProvider>
    );
    for (const row of DEMO_EXPORT_HISTORY) {
      expect(html).toContain(formatDemoExportWhen(row.at, "en"));
    }
  });

  it("exposes role=img with EN alt and fictional audit rows", () => {
    const { container } = renderWithIntl(<ExportHistoryVisual />);
    const root = container.querySelector(
      "[data-export-history]"
    ) as HTMLElement;
    expect(root).toBeTruthy();
    expect(
      screen.getByRole("img", { name: en.home.trust.history.alt })
    ).toBeInTheDocument();
    expect(screen.getByText(en.home.trust.history.title)).toBeInTheDocument();
    expect(screen.getByText(en.home.trust.history.colUser)).toBeInTheDocument();
    expect(screen.getByText(en.home.trust.history.colFile)).toBeInTheDocument();
    expect(screen.getByText(en.home.trust.history.colWhen)).toBeInTheDocument();

    for (const row of DEMO_EXPORT_HISTORY) {
      expect(
        within(root).getByText(
          en.home.trust.history[
            row.userKey as keyof typeof en.home.trust.history
          ]
        )
      ).toBeInTheDocument();
      expect(within(root).getAllByText(row.file).length).toBeGreaterThanOrEqual(
        1
      );
    }

    expect(root.textContent).not.toMatch(
      /\[REVIEW\]|confidence|fiabilité|@|\.com/i
    );
  });

  it("localizes FR chrome and keeps fictional users only", () => {
    renderWithIntl(<ExportHistoryVisual />, { locale: "fr" });
    expect(
      screen.getByRole("img", { name: fr.home.trust.history.alt })
    ).toBeInTheDocument();
    expect(screen.getByText(fr.home.trust.history.title)).toBeInTheDocument();
    expect(
      screen.getByText(fr.home.trust.history.userCamille)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Generali|MetLife|Malakoff|gmail|outlook/i)
    ).not.toBeInTheDocument();
  });
});
