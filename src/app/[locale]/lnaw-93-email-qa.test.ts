import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import sharp from "sharp";
import {
  EMAIL_LOGO_PATH,
  demoAcknowledgementEmail,
  emailLogoUrl,
  newsletterConfirmationEmail,
} from "@/lib/transactional-email";
import en from "../../../messages/en.json";

/** Pre-Repère document-arrow asset that still ships on prod (3555 bytes). */
const LEGACY_DOCUMENT_ARROW_BYTES = 3555;

const sendMail = vi.fn();
const mailConfigured = vi.fn();

vi.mock("@/lib/mailer", async () => {
  const actual =
    await vi.importActual<typeof import("@/lib/mailer")>("@/lib/mailer");
  return {
    ...actual,
    mailConfigured: () => mailConfigured(),
    sendMail: (...args: unknown[]) => sendMail(...args),
  };
});

/**
 * LNAW-93 QA follow-up — Repère email logo + soft-fail evidence.
 * Account-creation ack remains out of website scope (Gilbert).
 */
describe("LNAW-93 email QA (Repère logo + failure-path evidence)", () => {
  beforeEach(() => {
    vi.resetModules();
    sendMail.mockReset();
    mailConfigured.mockReset();
  });

  it("ships Repère logo-email.png, not the legacy document-arrow asset", async () => {
    const st = statSync(EMAIL_LOGO_PATH);
    expect(st.size).not.toBe(LEGACY_DOCUMENT_ARROW_BYTES);
    expect(st.size).toBe(3062);

    const meta = await sharp(EMAIL_LOGO_PATH).metadata();
    expect(meta.width).toBe(480);
    expect(meta.height).toBe(116);

    const sha = createHash("sha256")
      .update(readFileSync(EMAIL_LOGO_PATH))
      .digest("hex");
    // Fingerprint of the LNAW-147 Repère lockup (navy mark + LNA on white).
    expect(sha).toBe(
      "ad8266a5e6d1b34f1f546dca074fb57dcf54155026216d4e0c670ff849f24d84"
    );
  });

  it("cache-busts the email logo URL from the Repère asset hash", () => {
    const url = emailLogoUrl();
    const sha = createHash("sha256")
      .update(readFileSync(EMAIL_LOGO_PATH))
      .digest("hex")
      .slice(0, 10);
    expect(url).toBe(`https://lnaflow.com/brand/logo-email.png?v=${sha}`);
  });

  it("embeds the cache-busted Repère logo in demo + newsletter HTML (FR/EN)", () => {
    const logo = emailLogoUrl();
    for (const locale of ["en", "fr"] as const) {
      expect(demoAcknowledgementEmail(locale, "Ada").html).toContain(logo);
      expect(newsletterConfirmationEmail(locale).html).toContain(logo);
    }
  });

  it("demo-request soft-fails with HTTP 200 acknowledged:false when ack SMTP fails", async () => {
    mailConfigured.mockReturnValue(true);
    sendMail
      .mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({ ok: false, error: "SMTP down" });
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    const { resetRateLimit } = await import("@/lib/rate-limit");
    resetRateLimit();
    const { POST } = await import("@/app/api/demo-request/route");
    const res = await POST(
      new Request("http://localhost/api/demo-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Ada Broker",
          email: "ada@cabinet.fr",
          company: "Cabinet Ada",
          role: "other",
          locale: "en",
        }),
      })
    );

    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({
      success: true,
      acknowledged: false,
    });
    // Soft-fail UI copy must not promise a confirmation email.
    expect(en.demoForm.success.description).not.toMatch(/confirmation email/i);
    expect(en.demoForm.success.descriptionWithEmail).toMatch(
      /confirmation email/i
    );
    error.mockRestore();
  });

  it("newsletter soft-fails with HTTP 200 confirmed:false when confirm SMTP fails", async () => {
    mailConfigured.mockReturnValue(true);
    sendMail
      .mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({ ok: false, error: "SMTP down" });
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    const { resetRateLimit } = await import("@/lib/rate-limit");
    resetRateLimit();
    const { POST } = await import("@/app/api/newsletter/route");
    const res = await POST(
      new Request("http://localhost/api/newsletter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Forwarded-For": "198.51.100.93",
        },
        body: JSON.stringify({ email: "lea@example.fr", locale: "fr" }),
      })
    );

    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({
      success: true,
      confirmed: false,
    });
    error.mockRestore();
  });

  it("keeps DemoRequestForm soft-fail coverage in the form suite", () => {
    const formTest = readFileSync(
      join(process.cwd(), "src/components/forms/DemoRequestForm.test.tsx"),
      "utf8"
    );
    expect(formTest).toMatch(/acknowledged is false/);
    expect(formTest).toMatch(/success\.descriptionWithEmail/);
  });
});
