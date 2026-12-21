/**
 * Arabic-Indic (٠-٩) and Persian (۰-۹) digits to ASCII. A student typing a date
 * on an Arabic keyboard gets "٢٠٢٦-١٢-٢٠"; the API and the date check want
 * "2026-12-20".
 */
export const normalizeDigits = (value: string) =>
  value
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0));
