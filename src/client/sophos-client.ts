import { authManager } from "../auth/auth-manager.js";
import type { HttpMethod } from "../types/sophos-types.js";

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1000;

export interface RequestOptions {
  /** Full URL to request */
  url: string;
  /** HTTP method */
  method?: HttpMethod;
  /** Request body (will be JSON-serialized) */
  body?: unknown;
  /** Additional headers */
  headers?: Record<string, string>;
  /** URL query parameters */
  params?: Record<string, string | number | boolean | undefined>;
  /** Tenant ID (sets X-Tenant-ID header) */
  tenantId?: string;
  /** Partner ID (sets X-Partner-ID header) */
  partnerId?: string;
  /** Organization ID (sets X-Organization-ID header) */
  organizationId?: string;
}

export interface ApiResponse<T = unknown> {
  status: number;
  data: T;
  headers: Headers;
}

export class SophosClient {
  /**
   * Make an authenticated request to the Sophos Central API.
   * Handles retries with exponential backoff for transient errors.
   */
  async request<T = unknown>(options: RequestOptions): Promise<ApiResponse<T>> {
    const {
      method = "GET",
      body,
      headers: extraHeaders = {},
      params,
      tenantId,
      partnerId,
      organizationId,
    } = options;

    // Build URL with query parameters
    let url = options.url;
    if (params) {
      const searchParams = new URLSearchParams();
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null) {
          searchParams.set(key, String(value));
        }
      }
      const queryString = searchParams.toString();
      if (queryString) {
        url += (url.includes("?") ? "&" : "?") + queryString;
      }
    }

    // Build headers
    const authHeaders = await authManager.getAuthHeaders();
    const headers: Record<string, string> = {
      ...authHeaders,
      "Content-Type": "application/json",
      Accept: "application/json",
      ...extraHeaders,
    };

    if (tenantId) {
      headers["X-Tenant-ID"] = tenantId;
    }
    if (partnerId) {
      headers["X-Partner-ID"] = partnerId;
    }
    if (organizationId) {
      headers["X-Organization-ID"] = organizationId;
    }

    // Retry loop
    let lastError: Error | null = null;
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        const fetchOptions: RequestInit = {
          method,
          headers,
        };

        if (body && method !== "GET") {
          fetchOptions.body = JSON.stringify(body);
        }

        console.error(
          `[sophos-mcp] ${method} ${url}${attempt > 0 ? ` (retry ${attempt})` : ""}`
        );

        const response = await fetch(url, fetchOptions);

        // Handle rate limiting
        if (response.status === 429) {
          const retryAfter = response.headers.get("Retry-After");
          const delayMs = retryAfter
            ? parseInt(retryAfter, 10) * 1000
            : BASE_DELAY_MS * Math.pow(2, attempt);
          console.error(
            `[sophos-mcp] Rate limited. Retrying in ${delayMs}ms...`
          );
          await this.sleep(delayMs);
          continue;
        }

        // Handle server errors (retry)
        if (response.status >= 500) {
          const delayMs = BASE_DELAY_MS * Math.pow(2, attempt);
          console.error(
            `[sophos-mcp] Server error ${response.status}. Retrying in ${delayMs}ms...`
          );
          await this.sleep(delayMs);
          lastError = new Error(
            `Server error ${response.status}: ${await response.text()}`
          );
          continue;
        }

        // Handle auth errors — try refreshing token once
        if (response.status === 401 && attempt === 0) {
          console.error("[sophos-mcp] Token expired, re-authenticating...");
          authManager.clearToken();
          const newHeaders = await authManager.getAuthHeaders();
          headers["Authorization"] = newHeaders["Authorization"];
          continue;
        }

        // Parse response
        let data: T;
        const contentType = response.headers.get("Content-Type") || "";
        if (contentType.includes("application/json")) {
          data = (await response.json()) as T;
        } else {
          data = (await response.text()) as unknown as T;
        }

        if (!response.ok) {
          throw new Error(
            `API error ${response.status}: ${JSON.stringify(data)}`
          );
        }

        return {
          status: response.status,
          data,
          headers: response.headers,
        };
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        // Don't retry client errors (4xx except 401/429)
        if (lastError.message.includes("API error 4")) {
          throw lastError;
        }

        if (attempt < MAX_RETRIES - 1) {
          const delayMs = BASE_DELAY_MS * Math.pow(2, attempt);
          console.error(
            `[sophos-mcp] Request failed: ${lastError.message}. Retrying in ${delayMs}ms...`
          );
          await this.sleep(delayMs);
        }
      }
    }

    throw lastError || new Error("Request failed after max retries");
  }

  /** Convenience: GET request */
  async get<T = unknown>(
    url: string,
    options?: Omit<RequestOptions, "url" | "method">
  ): Promise<ApiResponse<T>> {
    return this.request<T>({ ...options, url, method: "GET" });
  }

  /** Convenience: POST request */
  async post<T = unknown>(
    url: string,
    body?: unknown,
    options?: Omit<RequestOptions, "url" | "method" | "body">
  ): Promise<ApiResponse<T>> {
    return this.request<T>({ ...options, url, method: "POST", body });
  }

  /** Convenience: PATCH request */
  async patch<T = unknown>(
    url: string,
    body?: unknown,
    options?: Omit<RequestOptions, "url" | "method" | "body">
  ): Promise<ApiResponse<T>> {
    return this.request<T>({ ...options, url, method: "PATCH", body });
  }

  /** Convenience: PUT request */
  async put<T = unknown>(
    url: string,
    body?: unknown,
    options?: Omit<RequestOptions, "url" | "method" | "body">
  ): Promise<ApiResponse<T>> {
    return this.request<T>({ ...options, url, method: "PUT", body });
  }

  /** Convenience: DELETE request */
  async delete<T = unknown>(
    url: string,
    options?: Omit<RequestOptions, "url" | "method"> & { data?: unknown }
  ): Promise<ApiResponse<T>> {
    const { data, ...rest } = options || {};
    return this.request<T>({ ...rest, url, method: "DELETE", body: data });
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// Singleton instance
export const sophosClient = new SophosClient();
