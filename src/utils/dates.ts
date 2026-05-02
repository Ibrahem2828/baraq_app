import dayjs from "dayjs";
import "dayjs/locale/ar";

dayjs.locale("ar");

export const DATE_FORMATS = {
  apiDate: "YYYY-MM-DD",
  displayDate: "DD MMM YYYY",
  displayDateTime: "DD MMM YYYY - hh:mm A",
} as const;

export const formatApiDate = (value: dayjs.ConfigType) => dayjs(value).format(DATE_FORMATS.apiDate);

export const formatDisplayDate = (value: dayjs.ConfigType) =>
  dayjs(value).format(DATE_FORMATS.displayDate);

export const formatDisplayDateTime = (value: dayjs.ConfigType) =>
  dayjs(value).format(DATE_FORMATS.displayDateTime);

export const isValidApiDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = dayjs(value);
  return date.isValid() && date.format(DATE_FORMATS.apiDate) === value;
};

export const formatDate = (value?: dayjs.ConfigType | null) => {
  if (!value) {
    return "-";
  }

  const date = dayjs(value);
  return date.isValid() ? date.format(DATE_FORMATS.displayDate) : "-";
};

export const formatDateRange = (
  startDate?: dayjs.ConfigType | null,
  endDate?: dayjs.ConfigType | null,
) => `${formatDate(startDate)} - ${formatDate(endDate)}`;
