import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

export function registerAlertTools(server: McpServer): void {
  // ── sophos_list_alerts ──────────────────────────────────────────────
  server.tool(
    "sophos_list_alerts",
    "List alerts from Sophos Central for a given tenant, with optional severity, product, category, date, and pagination filters.",
    {
      tenant_id: z.string().describe("The tenant ID to query alerts for"),
      severity: z
        .enum(["low", "medium", "high"])
        .optional()
        .describe("Filter alerts by severity level"),
      product: z
        .string()
        .optional()
        .describe("Filter alerts by product name (e.g. 'endpoint', 'server')"),
      category: z
        .string()
        .optional()
        .describe("Filter alerts by category (e.g. 'policy', 'runtime')"),
      from_date: z
        .string()
        .optional()
        .describe("Return alerts raised after this ISO 8601 timestamp"),
      page_size: z
        .number()
        .optional()
        .default(50)
        .describe("Number of alerts per page (default 50)"),
      page_key: z
        .string()
        .optional()
        .describe("Pagination key for fetching the next page of results"),
    },
    async ({ tenant_id, severity, product, category, from_date, page_size, page_key }) => {
      const apiHost = await tenantRouter.getApiHost(tenant_id);

      const params: Record<string, string | number | boolean | undefined> = {
        pageSize: page_size,
      };
      if (severity) params.severity = severity;
      if (product) params.product = product;
      if (category) params.category = category;
      if (from_date) params.from = from_date;
      if (page_key) params.pageFromKey = page_key;

      const response = await sophosClient.get(
        `${apiHost}/common/v1/alerts`,
        { tenantId: tenant_id, params }
      );

      return {
        content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }],
      };
    }
  );

  // ── sophos_get_alert ────────────────────────────────────────────────
  server.tool(
    "sophos_get_alert",
    "Get the full details of a specific alert by ID, including its allowedActions.",
    {
      tenant_id: z.string().describe("The tenant ID the alert belongs to"),
      alert_id: z.string().describe("The unique alert ID to retrieve"),
    },
    async ({ tenant_id, alert_id }) => {
      const apiHost = await tenantRouter.getApiHost(tenant_id);

      const response = await sophosClient.get(
        `${apiHost}/common/v1/alerts/${alert_id}`,
        { tenantId: tenant_id }
      );

      return {
        content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }],
      };
    }
  );

  // ── sophos_acknowledge_alert ────────────────────────────────────────
  server.tool(
    "sophos_acknowledge_alert",
    "Acknowledge a specific alert. This is a convenience shortcut that sends the 'acknowledge' action.",
    {
      tenant_id: z.string().describe("The tenant ID the alert belongs to"),
      alert_id: z.string().describe("The alert ID to acknowledge"),
      message: z
        .string()
        .optional()
        .describe("Optional message to attach to the acknowledgement"),
    },
    async ({ tenant_id, alert_id, message }) => {
      const apiHost = await tenantRouter.getApiHost(tenant_id);

      const body: Record<string, unknown> = { action: "acknowledge" };
      if (message) body.message = message;

      const response = await sophosClient.post(
        `${apiHost}/common/v1/alerts/${alert_id}/actions`,
        body,
        { tenantId: tenant_id }
      );

      return {
        content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }],
      };
    }
  );

  // ── sophos_take_alert_action ────────────────────────────────────────
  server.tool(
    "sophos_take_alert_action",
    "Perform an action on an alert (e.g. acknowledge, cleanPua, authPua, clearThreat, clearHmpa, sendMsgPua, sendMsgThreat).",
    {
      tenant_id: z.string().describe("The tenant ID the alert belongs to"),
      alert_id: z.string().describe("The alert ID to act on"),
      action: z
        .string()
        .describe(
          "The action to perform (e.g. 'acknowledge', 'cleanPua', 'authPua', 'clearThreat', 'clearHmpa', 'sendMsgPua', 'sendMsgThreat')"
        ),
      message: z
        .string()
        .optional()
        .describe("Optional message to attach to the action"),
    },
    async ({ tenant_id, alert_id, action, message }) => {
      const apiHost = await tenantRouter.getApiHost(tenant_id);

      const body: Record<string, unknown> = { action };
      if (message) body.message = message;

      const response = await sophosClient.post(
        `${apiHost}/common/v1/alerts/${alert_id}/actions`,
        body,
        { tenantId: tenant_id }
      );

      return {
        content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }],
      };
    }
  );
}
