/** Storage in megabytes, written in Arabic: "12.4 ميغابايت". */
export const formatMegabytes = (megabytes: number) => {
  const rounded = Math.round(megabytes * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)} ميغابايت`;
};

export const bytesToMegabytes = (bytes: number) => bytes / (1024 * 1024);

/** "7 من 15": the word "من" keeps the order right inside an Arabic line (a slash would flip). */
export const formatUsage = (used: string | number, limit: string | number) => `${used} من ${limit}`;

const unitByLimit: Record<string, "mb" | "count"> = {
  max_file_size_mb: "mb",
  max_storage_mb: "mb",
};

/** A plan limit with its unit; a missing value is "غير محدد", never an empty cell. */
export const formatLimit = (key: string, value: unknown) => {
  if (typeof value !== "number") return "غير محدد";
  return unitByLimit[key] === "mb" ? formatMegabytes(value) : String(value);
};
