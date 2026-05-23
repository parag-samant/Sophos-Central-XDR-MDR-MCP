import { getConfig } from "../config.js";
import type { TokenResponse } from "../types/sophos-types.js";

const TOKEN_URL = "https://id.sophos.com/api/v2/oauth2/token";
const REFRESH_BUFFER_MS = 5 * 60 * 1000; // Refresh 5 minutes before expiry

export class AuthManager {
  private accessToken: string | null = null;
  private tokenExpiresAt: number = 0;
  private refreshPromise: Promise<string> | null = null;

  /**
   * Authenticate to Sophos Central using OAuth2 client credentials.
   * Returns the JWT access token.
   */
  async authenticate(): Promise<string> {
    const config = getConfig();

    const body = new URLSearchParams({
      grant_type: "client_credentials",
      client_id: config.SOPHOS_CLIENT_ID,
      client_secret: config.SOPHOS_CLIENT_SECRET,
      scope: "token",
    });

    const response = await fetch(TOKEN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Authentication failed (${response.status}): ${errorText}`
      );
    }

    const data = (await response.json()) as TokenResponse;

    this.accessToken = data.access_token;
    this.tokenExpiresAt = Date.now() + data.expires_in * 1000;

    console.error(
      `[sophos-mcp] Authenticated successfully. Token expires in ${data.expires_in}s`
    );

    return this.accessToken;
  }

  /**
   * Get a valid access token, refreshing if needed.
   * Uses a promise lock to prevent concurrent refresh requests.
   */
  async getToken(): Promise<string> {
    if (this.accessToken && Date.now() < this.tokenExpiresAt - REFRESH_BUFFER_MS) {
      return this.accessToken;
    }

    // Prevent concurrent refresh requests
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = this.authenticate().finally(() => {
      this.refreshPromise = null;
    });

    return this.refreshPromise;
  }

  /**
   * Get authorization headers with a valid Bearer token.
   */
  async getAuthHeaders(): Promise<Record<string, string>> {
    const token = await this.getToken();
    return {
      Authorization: `Bearer ${token}`,
    };
  }

  /**
   * Check if we currently have a valid (non-expired) token.
   */
  isAuthenticated(): boolean {
    return (
      this.accessToken !== null &&
      Date.now() < this.tokenExpiresAt - REFRESH_BUFFER_MS
    );
  }

  /**
   * Clear the current token (force re-authentication on next request).
   */
  clearToken(): void {
    this.accessToken = null;
    this.tokenExpiresAt = 0;
  }
}

// Singleton instance
export const authManager = new AuthManager();
