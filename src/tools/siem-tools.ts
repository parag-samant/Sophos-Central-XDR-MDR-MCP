import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

export function registerSiemTools(server: McpServer): void {
  // ── sophos_get_siem_events ──────────────────────────────────────────
  server.tool(
    "sophos_get_siem_events",
    "Retrieve security events from the Sophos SIEM API for integration with external SIEM systems. Supports pagination via cursor and filtering by date and event type.",
    {
      tenant_id: z.string().describe("The tenant ID to query SIEM events for"),
      from_date: z
        .string()
        .optional()
        .describe("Return events after this UTC Unix timestamp (seconds since epoch)"),
      limit: z
        .number()
        .min(200)
        .max(1000)
        .optional()
        .default(200)
        .describe("Number of events to return (200–1000, default 200)"),
      cursor: z
        .string()
        .optional()
        .describe("Pagination cursor from a previous response to fetch the next batch"),
      exclude_types: z
        .string()
        .optional()
        .describe("Comma-separated list of event types to exclude from results"),
    },
    async ({ tenant_id, from_date, limit, cursor, exclude_types }) => {
      const apiHost = await tenantRouter.getApiHost(tenant_id);

      const params: Record<string, string | number | boolean | undefined> = {};
      if (from_date) params.from_date = from_date;
      if (limit) params.limit = limit;
      if (cursor) params.cursor = cursor;
      if (exclude_types) params.exclude_types = exclude_types;

      const response = await sophosClient.get(
        `${apiHost}/siem/v1/events`,
        { tenantId: tenant_id, params }
      );

      return {
        content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }],
      };
    }
  );

  // ── sophos_get_siem_alerts ──────────────────────────────────────────
  server.tool(
    "sophos_get_siem_alerts",
    "Retrieve alerts from the Sophos SIEM API for integration with external SIEM systems. Supports pagination via cursor and filtering by date.",
    {
      tenant_id: z.string().describe("The tenant ID to query SIEM alerts for"),
      from_date: z
        .string()
        .optional()
        .describe("Return alerts after this UTC Unix timestamp (seconds since epoch)"),
      limit: z
        .number()
        .min(200)
        .max(1000)
        .optional()
        .default(200)
        .describe("Number of alerts to return (200–1000, default 200)"),
      cursor: z
        .string()
        .optional()
        .describe("Pagination cursor from a previous response to fetch the next batch"),
    },
    async ({ tenant_id, from_date, limit, cursor }) => {
      const apiHost = await tenantRouter.getApiHost(tenant_id);

      const params: Record<string, string | number | boolean | undefined> = {};
      if (from_date) params.from_date = from_date;
      if (limit) params.limit = limit;
      if (cursor) params.cursor = cursor;

      const response = await sophosClient.get(
        `${apiHost}/siem/v1/alerts`,
        { tenantId: tenant_id, params }
      );

      return {
        content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }],
      };
    }
  );
}
