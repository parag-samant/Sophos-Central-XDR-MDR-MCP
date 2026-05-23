import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

export function registerEndpointTools(server: McpServer): void {
  // ── 1. List Endpoints ──────────────────────────────────────────────
  server.tool(
    "sophos_list_endpoints",
    "List endpoints in a Sophos Central tenant with optional filtering by type, health status, tamper protection, hostname, or free-text search. Returns paginated results.",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      type: z
        .enum(["computer", "server"])
        .optional()
        .describe("Filter by endpoint type"),
      health_status: z
        .enum(["good", "suspicious", "bad", "unknown"])
        .optional()
        .describe("Filter by overall health status"),
      tamper_enabled: z
        .boolean()
        .optional()
        .describe("Filter by tamper protection enabled/disabled"),
      hostname_contains: z
        .string()
        .optional()
        .describe("Filter endpoints whose hostname contains this substring"),
      search: z
        .string()
        .optional()
        .describe("Free-text search across endpoint fields"),
      page_size: z
        .number()
        .optional()
        .default(50)
        .describe("Number of results per page (default 50)"),
      page_key: z
        .string()
        .optional()
        .describe("Pagination key from a previous response"),
    },
    async ({
      tenant_id,
      type,
      health_status,
      tamper_enabled,
      hostname_contains,
      search,
      page_size,
      page_key,
    }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const params: Record<string, string | number | boolean | undefined> = {
          type,
          healthStatus: health_status,
          tamperProtectionEnabled: tamper_enabled,
          hostnameContains: hostname_contains,
          search,
          pageSize: page_size,
          pageFromKey: page_key,
        };

        const response = await sophosClient.get(
          `${apiHost}/endpoint/v1/endpoints`,
          { tenantId: tenant_id, params }
        );

        return {
          content: [
            { type: "text" as const, text: JSON.stringify(response.data, null, 2) },
          ],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text" as const, text: `Error listing endpoints: ${message}` }],
          isError: true,
        };
      }
    }
  );

  // ── 2. Get Endpoint ────────────────────────────────────────────────
  server.tool(
    "sophos_get_endpoint",
    "Get detailed information about a specific endpoint by its ID, including health, OS, network, assigned products, and isolation status.",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      endpoint_id: z.string().describe("Endpoint ID to retrieve"),
    },
    async ({ tenant_id, endpoint_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/endpoint/v1/endpoints/${endpoint_id}`,
          { tenantId: tenant_id }
        );

        return {
          content: [
            { type: "text" as const, text: JSON.stringify(response.data, null, 2) },
          ],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text" as const, text: `Error getting endpoint: ${message}` }],
          isError: true,
        };
      }
    }
  );

  // ── 3. Isolate Endpoint ────────────────────────────────────────────
  server.tool(
    "sophos_isolate_endpoint",
    "Isolate an endpoint from the network. The endpoint will only be able to communicate with Sophos Central. Use this for incident response to contain a compromised machine.",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      endpoint_id: z.string().describe("Endpoint ID to isolate"),
      comment: z
        .string()
        .optional()
        .describe("Reason for isolating the endpoint"),
    },
    async ({ tenant_id, endpoint_id, comment }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: { enabled: boolean; comment?: string } = { enabled: true };
        if (comment) body.comment = comment;

        const response = await sophosClient.post(
          `${apiHost}/endpoint/v1/endpoints/${endpoint_id}/isolation`,
          body,
          { tenantId: tenant_id }
        );

        return {
          content: [
            { type: "text" as const, text: JSON.stringify(response.data, null, 2) },
          ],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text" as const, text: `Error isolating endpoint: ${message}` }],
          isError: true,
        };
      }
    }
  );

  // ── 4. De-isolate Endpoint ─────────────────────────────────────────
  server.tool(
    "sophos_deisolate_endpoint",
    "Remove network isolation from an endpoint, restoring normal network connectivity.",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      endpoint_id: z.string().describe("Endpoint ID to de-isolate"),
      comment: z
        .string()
        .optional()
        .describe("Reason for removing isolation"),
    },
    async ({ tenant_id, endpoint_id, comment }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: { enabled: boolean; comment?: string } = { enabled: false };
        if (comment) body.comment = comment;

        const response = await sophosClient.post(
          `${apiHost}/endpoint/v1/endpoints/${endpoint_id}/isolation`,
          body,
          { tenantId: tenant_id }
        );

        return {
          content: [
            { type: "text" as const, text: JSON.stringify(response.data, null, 2) },
          ],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [
            { type: "text" as const, text: `Error de-isolating endpoint: ${message}` },
          ],
          isError: true,
        };
      }
    }
  );

  // ── 5. Get Tamper Protection ───────────────────────────────────────
  server.tool(
    "sophos_get_tamper_protection",
    "Get the tamper protection status and password for an endpoint. Tamper protection prevents unauthorized changes to Sophos agent settings.",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      endpoint_id: z.string().describe("Endpoint ID"),
    },
    async ({ tenant_id, endpoint_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/endpoint/v1/endpoints/${endpoint_id}/tamper-protection`,
          { tenantId: tenant_id }
        );

        return {
          content: [
            { type: "text" as const, text: JSON.stringify(response.data, null, 2) },
          ],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [
            { type: "text" as const, text: `Error getting tamper protection: ${message}` },
          ],
          isError: true,
        };
      }
    }
  );

  // ── 6. Set Tamper Protection ───────────────────────────────────────
  server.tool(
    "sophos_set_tamper_protection",
    "Enable or disable tamper protection on an endpoint. When enabled, Sophos agent settings cannot be changed without the tamper protection password.",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      endpoint_id: z.string().describe("Endpoint ID"),
      enabled: z
        .boolean()
        .describe("Set to true to enable tamper protection, false to disable"),
    },
    async ({ tenant_id, endpoint_id, enabled }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.post(
          `${apiHost}/endpoint/v1/endpoints/${endpoint_id}/tamper-protection`,
          { enabled },
          { tenantId: tenant_id }
        );

        return {
          content: [
            { type: "text" as const, text: JSON.stringify(response.data, null, 2) },
          ],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [
            { type: "text" as const, text: `Error setting tamper protection: ${message}` },
          ],
          isError: true,
        };
      }
    }
  );

  // ── 7. Delete Endpoint ─────────────────────────────────────────────
  server.tool(
    "sophos_delete_endpoint",
    "Delete an endpoint from Sophos Central. This removes the endpoint record but does not uninstall the agent. Use with caution.",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      endpoint_id: z.string().describe("Endpoint ID to delete"),
    },
    async ({ tenant_id, endpoint_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(
          `${apiHost}/endpoint/v1/endpoints/${endpoint_id}`,
          { tenantId: tenant_id }
        );

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(
                { success: true, status: response.status, data: response.data },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text" as const, text: `Error deleting endpoint: ${message}` }],
          isError: true,
        };
      }
    }
  );

  // ── 8. Scan Endpoint ───────────────────────────────────────────────
  server.tool(
    "sophos_scan_endpoint",
    "Trigger an on-demand scan on an endpoint. The scan runs asynchronously; this call initiates it.",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      endpoint_id: z.string().describe("Endpoint ID to scan"),
    },
    async ({ tenant_id, endpoint_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.post(
          `${apiHost}/endpoint/v1/endpoints/${endpoint_id}/scans`,
          {},
          { tenantId: tenant_id }
        );

        return {
          content: [
            { type: "text" as const, text: JSON.stringify(response.data, null, 2) },
          ],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text" as const, text: `Error triggering scan: ${message}` }],
          isError: true,
        };
      }
    }
  );

  // ── 9. List Endpoint Migrations ────────────────────────────────────
  server.tool(
    "sophos_list_endpoint_migrations",
    "List endpoint migration jobs for a tenant. Shows status of migrations from on-premises to Sophos Central.",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      page_size: z
        .number()
        .optional()
        .default(50)
        .describe("Number of results per page (default 50)"),
    },
    async ({ tenant_id, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/endpoint/v1/migrations`,
          { tenantId: tenant_id, params: { pageSize: page_size } }
        );

        return {
          content: [
            { type: "text" as const, text: JSON.stringify(response.data, null, 2) },
          ],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [
            { type: "text" as const, text: `Error listing migrations: ${message}` },
          ],
          isError: true,
        };
      }
    }
  );

  // ── 10. Force Update Check ─────────────────────────────────────────
  server.tool(
    "sophos_force_update_check",
    "Force an endpoint to check for and apply software updates from Sophos Central immediately.",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      endpoint_id: z.string().describe("Endpoint ID to force update check on"),
    },
    async ({ tenant_id, endpoint_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.post(
          `${apiHost}/endpoint/v1/endpoints/${endpoint_id}/update-checks`,
          {},
          { tenantId: tenant_id }
        );

        return {
          content: [
            { type: "text" as const, text: JSON.stringify(response.data, null, 2) },
          ],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [
            { type: "text" as const, text: `Error forcing update check: ${message}` },
          ],
          isError: true,
        };
      }
    }
  );

  // ── Request Forensic Logs ──────────────────────────────────────────
  server.tool(
    "sophos_request_forensic_logs",
    "Request forensic log collection from an endpoint for investigation.",
    { tenant_id: z.string().describe("Tenant UUID"), endpoint_id: z.string().describe("Endpoint UUID") },
    async ({ tenant_id, endpoint_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.post(`${apiHost}/endpoint/v1/endpoints/${endpoint_id}/forensic-logs`, {}, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── Bulk Isolate/Deisolate Endpoints ───────────────────────────────
  server.tool(
    "sophos_bulk_isolate_endpoints",
    "Isolate or deisolate multiple endpoints at once.",
    { tenant_id: z.string().describe("Tenant UUID"), endpoint_ids: z.string().describe("Comma-separated endpoint UUIDs"), enabled: z.boolean().describe("true to isolate, false to deisolate"), comment: z.string().optional() },
    async ({ tenant_id, endpoint_ids, enabled, comment }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const ids = endpoint_ids.split(",").map(id => id.trim());
        const body: Record<string, unknown> = { enabled, ids };
        if (comment) body.comment = comment;
        const response = await sophosClient.post(`${apiHost}/endpoint/v1/endpoints/isolation`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── List Peripheral Devices ────────────────────────────────────────
  server.tool(
    "sophos_list_peripherals",
    "List peripheral devices detected by peripheral control.",
    { tenant_id: z.string().describe("Tenant UUID"), page_size: z.number().optional().default(50) },
    async ({ tenant_id, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/endpoint/v1/settings/peripheral-control/peripherals`, { tenantId: tenant_id, params: { pageSize: page_size } });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── Get Peripheral Device ──────────────────────────────────────────
  server.tool(
    "sophos_get_peripheral",
    "Get details for a specific peripheral device.",
    { tenant_id: z.string().describe("Tenant UUID"), peripheral_id: z.string().describe("Peripheral UUID") },
    async ({ tenant_id, peripheral_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/endpoint/v1/settings/peripheral-control/peripherals/${peripheral_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );
}
