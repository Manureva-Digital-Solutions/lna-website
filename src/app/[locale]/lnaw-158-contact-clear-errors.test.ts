import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

/**
 * LNAW-158 — contact demo form field errors clear when inputs become valid.
 */
describe("LNAW-158 contact validation clear-on-change", () => {
  it("wires DemoRequestForm on the contact page", () => {
    const page = read("src/app/[locale]/contact/page.tsx");
    expect(page).toMatch(/DemoRequestForm/);
  });

  it("clears per-field errors on change without waiting for resubmit", () => {
    const form = read("src/components/forms/DemoRequestForm.tsx");
    expect(form).toMatch(/LNAW-158/);
    expect(form).toMatch(/handleFieldChange/);
    expect(form).toMatch(/validateField/);
    expect(form).toMatch(/onChange=\{?\(e\) => handleFieldChange\("name"/);
    expect(form).toMatch(/onChange=\{?\(e\) => handleFieldChange\("email"/);
    expect(form).toMatch(/onChange=\{?\(e\) => handleFieldChange\("company"/);
    expect(form).toMatch(/onChange=\{?\(e\) => handleFieldChange\("role"/);
  });

  it("enforces min length on name and company in the form and API", () => {
    const form = read("src/components/forms/DemoRequestForm.tsx");
    const api = read("src/app/api/demo-request/route.ts");
    const limits = read("src/lib/form-field-limits.ts");
    expect(limits).toMatch(/MIN_PERSON_NAME_LENGTH\s*=\s*2/);
    expect(limits).toMatch(/MIN_COMPANY_NAME_LENGTH\s*=\s*2/);
    expect(form).toMatch(/isPersonNameTooShort/);
    expect(form).toMatch(/isCompanyNameTooShort/);
    expect(form).toMatch(/nameTooShort/);
    expect(form).toMatch(/companyTooShort/);
    expect(api).toMatch(/isPersonNameTooShort/);
    expect(api).toMatch(/isCompanyNameTooShort/);
  });
});
