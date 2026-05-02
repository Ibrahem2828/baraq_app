export const formatDisplayName = (value: string) =>
  value
    .trim()
    .split(/\s+/)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");

export const formatMinutesAsDuration = (minutes: number) => {
  const safeMinutes = Math.max(0, Math.floor(minutes));
  const hours = Math.floor(safeMinutes / 60);
  const remainingMinutes = safeMinutes % 60;

  if (hours === 0) {
    return `${remainingMinutes}m`;
  }

  if (remainingMinutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${remainingMinutes}m`;
};

export const formatMinutes = (minutes: number) => {
  const safeMinutes = Math.max(0, Math.floor(Number.isFinite(minutes) ? minutes : 0));
  const hours = Math.floor(safeMinutes / 60);
  const remainingMinutes = safeMinutes % 60;

  if (hours === 0) {
    return `${remainingMinutes} دقيقة`;
  }

  if (remainingMinutes === 0) {
    return `${hours} ساعة`;
  }

  return `${hours} ساعة و${remainingMinutes} دقيقة`;
};

export const parsePercentage = (value: number | string | null | undefined) => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
  }

  const parsedValue = Number.parseFloat(value ?? "");
  return Number.isFinite(parsedValue) ? Math.max(0, Math.min(100, parsedValue)) : 0;
};

export const formatPercentage = (value: number | string | null | undefined) => {
  const percentage = parsePercentage(value);
  const rounded = Number.isInteger(percentage) ? percentage.toFixed(0) : percentage.toFixed(1);

  return `${rounded}%`;
};

export const truncateText = (value: string, maxLength = 80) => {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength).trimEnd()}...`;
};
