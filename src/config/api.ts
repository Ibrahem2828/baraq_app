import { API_BASE_URL } from "./env";

export const API_VERSION_PREFIX = "/api/v1";

export const apiRoute = (path: string): string => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_VERSION_PREFIX}${normalizedPath}`;
};

export const API_ORIGIN = API_BASE_URL;