import { beforeEach, describe, expect, it, vi } from "vitest";

const sendMail = vi.fn();
const mailConfigured = vi.fn();

vi.mock("@/lib/mailer", () => ({
  mailConfigured: () => mailConfigured(),
  escapeHtml: (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;"),
  sendMail: (...args: unknown[]) => sendMail(...args),
}));

/** Fresh module graph + limiter counters per test (LNAW-132). */
async function loadRoute() {
  const { resetRateLimit } = await import("@/lib/rate-limit");
  resetRateLimit();
  const contact = await import("./route");
  return contact.POST;
}

function contactRequest(
  body: Record<string, unknown>,
  ip = "198.51.100.40"
): Request {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Forwarded-For": ip,
    },
    body: JSON.stringify(body),
  });
}

const validBody = {
  name: "Léa Martin",
  email: "lea@example.fr",
  reason: "Demo Request",
  message: "Bonjour, je souhaite une démo.",
};

describe("POST /api/contact (LNAW-132)", () => {
  beforeEach(() => {
    vi.resetModules();
    sendMail.mockReset();
    mailConfigured.mockReset();
  });

  it("sends mail when SMTP is configured", async () => {
    mailConfigured.mockReturnValue(true);
    sendMail.mockResolvedValue({ ok: true });

    const POST = await loadRoute();
    const res = await POST(contactRequest(validBody));

    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ success: true });
    expect(sendMail).toHaveBeenCalledTimes(1);
    const payload = sendMail.mock.calls[0][0] as {
      replyTo: { email: string; name: string };
      subject: string;
    };
    expect(payload.replyTo).toEqual({
      email: "lea@example.fr",
      name: "Léa Martin",
    });
    expect(payload.subject).toContain("Léa Martin");
  });

  it("returns delivered:false when SMTP is not configured (no-SMTP case)", async () => {
    mailConfigured.mockReturnValue(false);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    const POST = await loadRoute();
    const res = await POST(contactRequest(validBody));

    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({
      success: true,
      delivered: false,
    });
    expect(sendMail).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it("returns 400 for missing fields without calling SMTP", async () => {
    mailConfigured.mockReturnValue(true);
    const POST = await loadRoute();
    const res = await POST(
      contactRequest({ name: "Ada", email: "ada@example.com" })
    );

    expect(res.status).toBe(400);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("returns 429 with Retry-After once one IP exceeds the limit", async () => {
    mailConfigured.mockReturnValue(true);
    sendMail.mockResolvedValue({ ok: true });

    const POST = await loadRoute();
    for (let i = 0; i < 5; i++) {
      const res = await POST(
        contactRequest(
          { ...validBody, email: `lea${i}@example.fr` },
          "203.0.113.70"
        )
      );
      expect(res.status).toBe(200);
    }
    expect(sendMail).toHaveBeenCalledTimes(5);

    const blocked = await POST(
      contactRequest({ ...validBody, email: "lea6@example.fr" }, "203.0.113.70")
    );

    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("Retry-After")).toMatch(/^\d+$/);
    expect(Number(blocked.headers.get("Retry-After"))).toBeGreaterThan(0);
    await expect(blocked.json()).resolves.toEqual({ error: "rate_limited" });
    expect(sendMail).toHaveBeenCalledTimes(5);
  });

  it("checks the limit before body parse (invalid JSON still 429 after limit)", async () => {
    mailConfigured.mockReturnValue(true);
    sendMail.mockResolvedValue({ ok: true });

    const POST = await loadRoute();
    for (let i = 0; i < 5; i++) {
      await POST(
        contactRequest(
          { ...validBody, email: `ok${i}@example.fr` },
          "203.0.113.71"
        )
      );
    }

    const blocked = await POST(
      new Request("http://localhost/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Forwarded-For": "203.0.113.71",
        },
        body: "{not json",
      })
    );

    expect(blocked.status).toBe(429);
    await expect(blocked.json()).resolves.toEqual({ error: "rate_limited" });
    expect(sendMail).toHaveBeenCalledTimes(5);
  });

  it("does not consume the demo-request or newsletter buckets", async () => {
    mailConfigured.mockReturnValue(true);
    sendMail.mockResolvedValue({ ok: true });

    const { resetRateLimit } = await import("@/lib/rate-limit");
    resetRateLimit();
    const { POST: contact } = await import("./route");
    const { POST: demoRequest } = await import("../demo-request/route");
    const { POST: newsletter } = await import("../newsletter/route");

    for (let i = 0; i < 5; i++) {
      await contact(
        contactRequest(
          { ...validBody, email: `c${i}@example.fr` },
          "203.0.113.72"
        )
      );
    }
    expect(
      (
        await contact(
          contactRequest(
            { ...validBody, email: "c6@example.fr" },
            "203.0.113.72"
          )
        )
      ).status
    ).toBe(429);

    const demo = await demoRequest(
      new Request("http://localhost/api/demo-request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Forwarded-For": "203.0.113.72",
        },
        body: JSON.stringify({
          name: "Léa Martin",
          email: "lea@example.fr",
          company: "Cabinet Martin",
          role: "accountant",
          locale: "fr",
        }),
      })
    );
    expect(demo.status).toBe(200);

    const news = await newsletter(
      new Request("http://localhost/api/newsletter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Forwarded-For": "203.0.113.72",
        },
        body: JSON.stringify({ email: "lea@example.fr", locale: "fr" }),
      })
    );
    expect(news.status).toBe(200);
  });
});
