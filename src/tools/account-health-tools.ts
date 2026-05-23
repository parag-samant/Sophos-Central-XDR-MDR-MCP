import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

export function registerAccountHealthTools(server: McpServer): void {
  server.tool(
    "sophos_get_account_health",
    "Get account health check report for a tenant. Shows protection status, policy compliance, and configuration issues.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
    },
    async ({ tenant_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/account-health-check/v1/health-check`,
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_snooze_health_check",
    "Snooze a specific health check finding for a period of time.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      finding_id: z.string().describe("Health check finding ID to snooze"),
      duration_days: z.number().optional().default(7).describe("Days to snooze (default 7)"),
    },
    async ({ tenant_id, finding_id, duration_days }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.post(
          `${apiHost}/account-health-check/v1/snooze`,
          { findingId: finding_id, durationDays: duration_days },
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_get_health_scores_history",
    "Get historical health check scores for a tenant to track improvement over time.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      from_date: z.string().optional().describe("Start date (ISO 8601)"),
      to_date: z.string().optional().describe("End date (ISO 8601)"),
    },
    async ({ tenant_id, from_date, to_date }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const params: Record<string, string> = {};
        if (from_date) params.from = from_date;
        if (to_date) params.to = to_date;
        const response = await sophosClient.get(
          `${apiHost}/account-health-check/v1/scores/historical`,
          { tenantId: tenant_id, params }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );
}
