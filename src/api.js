export const API_BASE = "http://127.0.0.1:5000"; // backend host
export const API = `${API_BASE}/api`;

// ---- POST helper ----
export async function apiPost(path, body = {}, isForm = false) {
  const url = `${API}${path}`;
  const options = { method: "POST" };

  if (isForm) {
    // FormData (used for file uploads)
    options.body = body;
  } else {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(body);
  }

  const res = await fetch(url, options);

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`POST ${url} failed: ${res.status} ${res.statusText} - ${text}`);
  }

  return res.json();
}

// ---- GET helper ----
export async function apiGet(path) {
  const url = `${API}${path}`;
  const res = await fetch(url);

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GET ${url} failed: ${res.status} ${res.statusText} - ${text}`);
  }

  return res.json();
}

// ---- DELETE helper ----
export async function apiDelete(path, body = {}) {
  const url = `${API}${path}`;

  const res = await fetch(url, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`DELETE ${url} failed: ${res.status} ${res.statusText} - ${text}`);
  }

  return res.json();
}
