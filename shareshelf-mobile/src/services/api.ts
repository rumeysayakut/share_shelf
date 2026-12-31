import * as SecureStore from "expo-secure-store";

export const API_URL = (
  process.env.EXPO_PUBLIC_API_URL || "http://13.60.180.105:8080"
).replace(/\/$/, "");

let accessToken: string | null = null;
let refreshToken: string | null = null;

export function setSession(access: string | null, refresh: string | null) {
  accessToken = access;
  refreshToken = refresh;
}

export function getRefreshToken() {
  return refreshToken;
}

export function clearSession() {
  accessToken = null;
  refreshToken = null;
}

export function mediaUrl(path?: string | null) {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

type RequestOptions = {
  method?: string;
  body?: unknown;
};

async function send(
  path: string,
  options: RequestOptions,
  retry: boolean,
): Promise<Response> {
  const headers: Record<string, string> = { Accept: "application/json" };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  if (refreshToken) {
    headers.Cookie = `SHARE_SHELF_REFRESH=${refreshToken}`;
  }

  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method || "GET",
      headers,
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new Error(`Sunucuya bağlanılamadı: ${API_URL}${path}`);
  }

  if (
    response.status === 401 &&
    retry &&
    refreshToken &&
    !path.startsWith("/api/auth/")
  ) {
    const refreshResponse = await fetch(`${API_URL}/api/auth/mobile/refresh`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (refreshResponse.ok) {
      const refreshed = await refreshResponse.json();

      setSession(refreshed.accessToken, refreshed.refreshToken);

      await Promise.all([
        SecureStore.setItemAsync("shareshelf_access", refreshed.accessToken),
        SecureStore.setItemAsync("shareshelf_refresh", refreshed.refreshToken),
      ]);

      return send(path, options, false);
    }
  }

  return response;
}

export async function api<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const response = await send(path, options, true);

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();

  let data: any = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const message =
      typeof data === "string"
        ? data
        : data?.message ||
          data?.detail ||
          data?.error ||
          data?.status ||
          "İşlem tamamlanamadı.";

    throw new Error(`${response.status} - ${path} - ${message}`);
  }

  return data as T;
}

export const endpoints = {
  books: "/api/books",
  shares: "/api/book-shares",
  communities: "/api/communities",
  login: "/api/auth/login",
  register: "/api/auth/register",
  borrowingIncoming: "/api/borrowings/incoming",
  borrowingSent: "/api/borrowings/sent",
  borrowingOperations: "/api/borrowings/operations",
};
