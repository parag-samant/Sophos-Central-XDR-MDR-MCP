import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

export function registerDetectionsTools(server: McpServer): void {
  server.tool(
    "sophos_start_detections_query",
    "Start a detections query to search for threats detected across endpoints.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      from_date: z.string().optional().describe("Start date (ISO 8601)"),
      to_date: z.string().optional().describe("End date (ISO 8601)"),
      category: z.string().optional().describe("Detection category filter"),
      severity: z.string().optional().describe("Severity filter"),
      page_size: z.number().optional().default(50).describe("Results per page"),
    },
    async ({ tenant_id, from_date, to_date, category, severity, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = { pageSize: page_size };
        if (from_date) body.from = from_date;
        if (to_date) body.to = to_date;
        if (category) body.category = category;
        if (severity) body.severity = severity;
        const response = await sophosClient.post(
          `${apiHost}/detections/v1/queries/detections`,
          body,
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_get_detections_query_status",
    "Get status of a running detections query.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      query_id: z.string().describe("Detections query UUID"),
    },
    async ({ tenant_id, query_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/detections/v1/queries/detections/${query_id}`,
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_get_detections_query_results",
    "Get results of a completed detections query.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      query_id: z.string().describe("Detections query UUID"),
      page_size: z.number().optional().default(50).describe("Results per page"),
      offset: z.number().optional().default(0).describe("Results offset"),
    },
    async ({ tenant_id, query_id, page_size, offset }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/detections/v1/queries/detections/${query_id}/results`,
          { tenantId: tenant_id, params: { pageSize: page_size, offset } }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_get_detection_counts",
    "Get detection counts grouped by category, severity, or time.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      from_date: z.string().optional().describe("Start date (ISO 8601)"),
      to_date: z.string().optional().describe("End date (ISO 8601)"),
      category: z.string().optional().describe("Detection category filter"),
    },
    async ({ tenant_id, from_date, to_date, category }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const params: Record<string, string> = {};
        if (from_date) params.from = from_date;
        if (to_date) params.to = to_date;
        if (category) params.category = category;
        const response = await sophosClient.get(
          `${apiHost}/detections/v1/queries/detections/counts`,
          { tenantId: tenant_id, params }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_start_detections_group_query",
    "Start a grouped detections query (detections grouped by commonality).",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      from_date: z.string().optional().describe("Start date (ISO 8601)"),
      to_date: z.string().optional().describe("End date (ISO 8601)"),
      group_by: z.string().optional().describe("Field to group detections by"),
      page_size: z.number().optional().default(50).describe("Results per page"),
    },
    async ({ tenant_id, from_date, to_date, group_by, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = { pageSize: page_size };
        if (from_date) body.from = from_date;
        if (to_date) body.to = to_date;
        if (group_by) body.groupBy = group_by;
        const response = await sophosClient.post(
          `${apiHost}/detections/v1/queries/detections-group`,
          body,
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_get_detections_group_results",
    "Get results of a completed grouped detections query.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      query_id: z.string().describe("Grouped detections query UUID"),
      page_size: z.number().optional().default(50).describe("Results per page"),
      offset: z.number().optional().default(0).describe("Results offset"),
    },
    async ({ tenant_id, query_id, page_size, offset }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/detections/v1/queries/detections-group/${query_id}/results`,
          { tenantId: tenant_id, params: { pageSize: page_size, offset } }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );
}
