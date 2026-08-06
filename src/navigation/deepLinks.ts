export type PasswordResetLinkParams = {
  token: string;
  uid: string;
};

const maxParameterLength = 256;
const validResetParameter = /^[A-Za-z0-9_-]{1,256}$/;

const normalizeParameter = (value: string | null): string | null => {
  if (!value) return null;
  const normalized = value.trim();
  return validResetParameter.test(normalized) && normalized.length <= maxParameterLength
    ? normalized
    : null;
};

export const getPasswordResetLinkParams = (url: string): PasswordResetLinkParams | null => {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "baraq:" || parsed.hostname !== "reset-password") return null;
    if (parsed.pathname !== "" && parsed.pathname !== "/") return null;

    const uid = normalizeParameter(parsed.searchParams.get("uid"));
    const token = normalizeParameter(parsed.searchParams.get("token"));
    return uid && token ? { uid, token } : null;
  } catch {
    return null;
  }
};

export const isAllowedDeepLink = (url: string): boolean => getPasswordResetLinkParams(url) !== null;