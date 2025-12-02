"use client";

export const BACKEND_BASE = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8080";

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T | null> {
  const url = path.startsWith("http://") || path.startsWith("https://") ? path : `${BACKEND_BASE}${path}`;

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
  } catch (networkError) {
    console.error("Network error:", networkError);
    return null;
  }

  if (res.status === 401 || res.status === 403) {
    console.warn("Session expired or unauthorized. Redirecting to login…");
    if (typeof window !== "undefined") window.location.href = "/login";
    return null;
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error("HTTP Error:", res.status, res.statusText, text);
    return null;
  }

  try {
    const json = await res.json();
    return json as T; // returnerar direkt DTO från backend
  } catch (err) {
    console.error("Response is not valid JSON:", err);
    return null;
  }
}

