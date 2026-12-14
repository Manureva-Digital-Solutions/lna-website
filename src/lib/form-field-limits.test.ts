import { describe, expect, it } from "vitest";
import {
  MIN_COMPANY_NAME_LENGTH,
  MIN_PERSON_NAME_LENGTH,
  isCompanyNameTooShort,
  isPersonNameTooShort,
} from "@/lib/form-field-limits";

describe("form-field-limits (LNAW-158 follow-up)", () => {
  it("rejects single-character and whitespace-padded short names", () => {
    expect(MIN_PERSON_NAME_LENGTH).toBe(2);
    expect(MIN_COMPANY_NAME_LENGTH).toBe(2);
    expect(isPersonNameTooShort("")).toBe(true);
    expect(isPersonNameTooShort(" ")).toBe(true);
    expect(isPersonNameTooShort("A")).toBe(true);
    expect(isPersonNameTooShort(" A ")).toBe(true);
    expect(isPersonNameTooShort("Jo")).toBe(false);
    expect(isCompanyNameTooShort("X")).toBe(true);
    expect(isCompanyNameTooShort("3M")).toBe(false);
  });
});
