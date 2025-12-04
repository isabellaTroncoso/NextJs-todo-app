"use client";

export const BACKEND_BASE = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8080";

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url =
    path.startsWith("http://") || path.startsWith("https://")
      ? path
      : `${BACKEND_BASE}${path}`;
  
  let res: Response;
  
  try {
    res = await fetch(url, {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    const err: any = new Error("Network error");
    throw err;
  }

  // Hämta alltid response text
  const text = await res.text().catch(() => "");
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    const err: any = new Error(data?.message || "Request failed");
    err.status = res.status;
    err.body = data;

    // Endast auto-redirect om vi INTE är på /login eller /register
    if ((res.status === 401 || res.status === 403) && typeof window !== "undefined") {
      const path = window.location.pathname;
      if (path !== "/login" && path !== "/register") {
        window.location.href = "/login";
      }
    }

    throw err;
  }

  // Returnera parsed JSON
  return data as T;
}


