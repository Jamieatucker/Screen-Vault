import { REQUEST_TIMEOUT_MS } from "@/lib/constants";
import type { Result } from "@/types/media";

export interface FetchJsonOptions {
  timeoutMs?: number;
  retries?: number;
  retryOnHttpError?: boolean;
  method?: "GET" | "POST";
  body?: string;
  headers?: Record<string, string>;
}

export async function fetchJson(url: string, options?: FetchJsonOptions): Promise<Result<unknown>> {
  const timeoutMs = options?.timeoutMs ?? REQUEST_TIMEOUT_MS;
  const retries = options?.retries ?? 1;
  const retryOnHttpError = options?.retryOnHttpError ?? true;
  const method = options?.method ?? "GET";
  let lastError = "Request failed";

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const headers: Record<string, string> = {
        Accept: "application/json",
        ...(options?.headers ?? {}),
      };
      if (method === "POST" && !headers["Content-Type"]) {
        headers["Content-Type"] = "application/json";
      }

      const response = await fetch(url, {
        method,
        headers,
        body: options?.body,
        signal: controller.signal,
        mode: "cors",
      });

      if (!response.ok) {
        lastError = `HTTP ${response.status}`;
        const retryable = response.status === 429 || response.status >= 500;
        if (retryOnHttpError && retryable && attempt < retries) {
          await delay(response.status === 429 ? 800 : 400);
          continue;
        }
        return { ok: false, error: lastError };
      }

      const data: unknown = await response.json();
      return { ok: true, data };
    } catch (error) {
      lastError = describeFetchError(error);
      if (attempt < retries) {
        await delay(400);
        continue;
      }
    } finally {
      clearTimeout(timer);
    }
  }

  return { ok: false, error: lastError };
}

export async function firstOk<T>(tasks: Array<Promise<Result<T>>>): Promise<Result<T>> {
  if (tasks.length === 0) {
    return { ok: false, error: "No catalog hosts were available" };
  }

  return new Promise((resolve) => {
    let remaining = tasks.length;
    let lastError = "Request failed";
    let settled = false;

    for (const task of tasks) {
      void task.then((result) => {
        if (settled) {
          return;
        }
        if (result.ok) {
          settled = true;
          resolve(result);
          return;
        }
        lastError = result.error;
        remaining -= 1;
        if (remaining === 0) {
          settled = true;
          resolve({ ok: false, error: lastError });
        }
      });
    }
  });
}

export function describeFetchError(error: unknown): string {
  if (error instanceof DOMException && error.name === "AbortError") {
    return "The catalog timed out";
  }
  if (error instanceof TypeError) {
    return "The catalog could not be reached from the browser";
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "Network error";
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
