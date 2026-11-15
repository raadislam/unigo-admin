const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.unigo-bd.com/admin-api").replace(/\/+$/, "");

function xsrfToken() {
  const item = document.cookie.split("; ").find(value => value.startsWith("XSRF-TOKEN="));
  return item ? decodeURIComponent(item.slice("XSRF-TOKEN=".length)) : "";
}

async function fetchWithRetry(url: string, init: RequestInit = {}, attempts = 3) {
  let lastError: unknown;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url, init);
      if (![429, 500, 502, 503, 504].includes(response.status) || attempt === attempts - 1) return response;
      await new Promise(resolve => window.setTimeout(resolve, 400 * (attempt + 1)));
    } catch (error) {
      lastError = error;
      if (attempt === attempts - 1) throw error;
      await new Promise(resolve => window.setTimeout(resolve, 400 * (attempt + 1)));
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Network request failed");
}

export async function adminFetch(path: string, init: RequestInit = {}) {
  const method = (init.method || "GET").toUpperCase();
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");

  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    const csrf = await fetchWithRetry(`${API_BASE}/csrf`, {
      credentials: "include",
      headers: { Accept: "application/json" },
      cache: "no-store"
    });

    if (!csrf.ok) throw new Error("Could not initialise secure session. Please try again.");
    const token = xsrfToken();
    if (token) headers.set("X-XSRF-TOKEN", token);
  }

  const request = () => fetchWithRetry(
    `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`,
    { ...init, method, headers, credentials: "include", cache: "no-store" },
    method === "GET" || method === "HEAD" ? 3 : 1
  );

  const response = await request();

  if (response.status === 401 && typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
    window.location.replace("/login/");
  }

  return response;
}

export async function adminLogin(email: string, password: string) {
  const response = await adminFetch("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.message || "Unable to sign in");
  return payload;
}

export async function adminLogout() {
  const response = await adminFetch("/auth/logout", { method: "POST" });
  if (!response.ok) throw new Error("Unable to sign out");
}

export async function adminSession() {
  const response = await fetchWithRetry(
    `${API_BASE}/auth/me`,
    { credentials: "include", headers: { Accept: "application/json" }, cache: "no-store" },
    3
  );

  if (response.status === 401) throw new Error("Unauthenticated");
  if (!response.ok) throw new Error("The secure session service is temporarily unavailable.");
  return response.json();
}
