const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://13.60.180.105:8080";

let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

type RequestOptions = {
  method?: string;
  body?: unknown;
};

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json"
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method || "GET",
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body)
    });
  } catch {
    throw new Error("Sunucuya bağlanılamadı. İnternet bağlantısını ve API adresini kontrol edin.");
  }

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
        : data?.message || data?.detail || data?.error || "İşlem tamamlanamadı.";
    throw new Error(message);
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
  borrowingOperations: "/api/borrowings/operations"
};
