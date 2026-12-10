import type { PrototypeAnnotation } from "./shared";

const configuredBase = (import.meta.env.VITE_ANNOTATION_API_BASE || "").replace(/\/$/, "");
const endpoint = `${configuredBase}/api/annotations`;

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  if (window.location.protocol === "file:" && !configuredBase) {
    throw new Error("共享批注需通过 Portal 共享服务打开");
  }
  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    cache: "no-store",
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || `批注服务请求失败（${response.status}）`);
  return body as T;
}

export async function listAnnotations() {
  const body = await request<{ annotations: PrototypeAnnotation[] }>(endpoint);
  return body.annotations;
}

export async function getAnnotation(id: string) {
  const body = await request<{ annotation: PrototypeAnnotation }>(`${endpoint}/${encodeURIComponent(id)}`);
  return body.annotation;
}

export async function createAnnotation(annotation: Omit<PrototypeAnnotation, "id">) {
  const body = await request<{ annotation: PrototypeAnnotation }>(endpoint, {
    method: "POST",
    body: JSON.stringify(annotation),
  });
  return body.annotation;
}

export async function updateAnnotation(annotation: PrototypeAnnotation) {
  const body = await request<{ annotation: PrototypeAnnotation }>(`${endpoint}/${encodeURIComponent(annotation.id)}`, {
    method: "PUT",
    body: JSON.stringify(annotation),
  });
  return body.annotation;
}

export async function deleteAnnotation(id: string) {
  await request<{ deleted: true; id: string }>(`${endpoint}/${encodeURIComponent(id)}`, { method: "DELETE" });
}
