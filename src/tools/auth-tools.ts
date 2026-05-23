import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { authManager } from "../auth/auth-manager.js";
import { tenantRouter } from "../client/tenant-router.js";

/**
 * Register authentication and identity discovery tools.
 */
export function registerAuthTools(server: McpServer): void {
  // ── sophos_authenticate ──────────────────────────────────────────────
  server.tool(
    "sophos_authenticate",
    "Authenticate to Sophos Central using OAuth2 client credentials and obtain a JWT access token. " +
      "Call this first before using any other Sophos tools. Returns success status and token expiry information.",
    {},
    async () => {
      try {
        await authManager.authenticate();

        const isAuth = authManager.isAuthenticated();

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(
                {
                  success: true,
                  message: "Successfully authenticated to Sophos Central.",
                  authenticated: isAuth,
                },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error);
        console.error(`[sophos-mcp] Authentication error: ${message}`);
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(
                {
                  success: false,
                  error: message,
                },
                null,
                2
              ),
            },
          ],
          isError: true,
        };
      }
    }
  );

  // ── sophos_whoami ────────────────────────────────────────────────────
  server.tool(
    "sophos_whoami",
    "Discover the authenticated identity — Partner, Organization, or Tenant ID, type, and regional API hosts. " +
      "Use this to determine what kind of account is connected and which API endpoints to use.",
    {},
    async () => {
      try {
        const whoAmI = await tenantRouter.getWhoAmI();

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(whoAmI, null, 2),
            },
          ],
        };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error);
        console.error(`[sophos-mcp] WhoAmI error: ${message}`);
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(
                {
                  success: false,
                  error: message,
                },
                null,
                2
              ),
            },
          ],
          isError: true,
        };
      }
    }
  );
}
