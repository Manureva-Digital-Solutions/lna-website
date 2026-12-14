/**
 * Shared length floors for lead forms (LNAW-158 follow-up).
 * Blocks single-character / empty-after-trim nonsense on name and company.
 */
export const MIN_PERSON_NAME_LENGTH = 2;
export const MIN_COMPANY_NAME_LENGTH = 2;

export function trimmedLength(value: string): number {
  return value.trim().length;
}

export function isPersonNameTooShort(value: string): boolean {
  return trimmedLength(value) < MIN_PERSON_NAME_LENGTH;
}

export function isCompanyNameTooShort(value: string): boolean {
  return trimmedLength(value) < MIN_COMPANY_NAME_LENGTH;
}
