import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

export function registerLiveDiscoverTools(server: McpServer): void {
  // ── sophos_run_live_query ───────────────────────────────────────────
  server.tool(
    "sophos_run_live_query",
    "Run a Live Discover SQL query against one or more endpoints in real time. Returns a run ID to poll for status and results.",
    {
      tenant_id: z.string().describe("The tenant ID to run the live query against"),
      query: z.string().describe("The SQL query string to execute on endpoints"),
      endpoint_ids: z
        .string()
        .optional()
        .describe("Comma-separated list of endpoint IDs to target. If omitted, the query runs against all eligible endpoints."),
      variables: z
        .string()
        .optional()
        .describe("JSON string of template variable key-value pairs to substitute into the query"),
    },
    async ({ tenant_id, query, endpoint_ids, variables }) => {
      const apiHost = await tenantRouter.getApiHost(tenant_id);

      const body: Record<string, unknown> = {
        adHocQuery: {
          template: query,
        },
      };

      if (endpoint_ids) {
        const ids = endpoint_ids.split(",").map((id) => id.trim()).filter(Boolean);
        body.matchEndpoints = {
          filters: [{ ids }],
        };
      }

      if (variables) {
        try {
          body.variables = JSON.parse(variables);
        } catch (e) {
          return {
            content: [
              {
                type: "text" as const,
                text: JSON.stringify(
                  { error: "Invalid JSON in 'variables' parameter", details: String(e) },
                  null,
                  2
                ),
              },
            ],
          };
        }
      }

      const response = await sophosClient.post(
        `${apiHost}/live-discover/v1/queries/runs`,
        body,
        { tenantId: tenant_id }
      );

      return {
        content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }],
      };
    }
  );

  // ── sophos_get_live_query_status ────────────────────────────────────
  server.tool(
    "sophos_get_live_query_status",
    "Check the status of a previously submitted Live Discover query run.",
    {
      tenant_id: z.string().describe("The tenant ID the query was run against"),
      run_id: z.string().describe("The query run ID returned by sophos_run_live_query"),
    },
    async ({ tenant_id, run_id }) => {
      const apiHost = await tenantRouter.getApiHost(tenant_id);

      const response = await sophosClient.get(
        `${apiHost}/live-discover/v1/queries/runs/${run_id}`,
        { tenantId: tenant_id }
      );

      return {
        content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }],
      };
    }
  );

  // ── sophos_get_live_query_results ───────────────────────────────────
  server.tool(
    "sophos_get_live_query_results",
    "Retrieve the results of a completed Live Discover query run. Supports pagination via page_size and offset.",
    {
      tenant_id: z.string().describe("The tenant ID the query was run against"),
      run_id: z.string().describe("The query run ID to fetch results for"),
      page_size: z
        .number()
        .optional()
        .describe("Number of result rows per page"),
      offset: z
        .number()
        .optional()
        .describe("Offset into the result set for pagination"),
    },
    async ({ tenant_id, run_id, page_size, offset }) => {
      const apiHost = await tenantRouter.getApiHost(tenant_id);

      const params: Record<string, string | number | boolean | undefined> = {};
      if (page_size !== undefined) params.pageSize = page_size;
      if (offset !== undefined) params.offset = offset;

      const response = await sophosClient.get(
        `${apiHost}/live-discover/v1/queries/runs/${run_id}/results`,
        { tenantId: tenant_id, params }
      );

      return {
        content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }],
      };
    }
  );

  // ── sophos_list_saved_live_queries ──────────────────────────────────
  server.tool(
    "sophos_list_saved_live_queries",
    "List saved Live Discover queries available for the tenant.",
    { tenant_id: z.string().describe("Tenant UUID"), page_size: z.number().optional().default(50) },
    async ({ tenant_id, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/live-discover/v1/queries`, { tenantId: tenant_id, params: { pageSize: page_size } });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── sophos_get_saved_live_query ─────────────────────────────────────
  server.tool(
    "sophos_get_saved_live_query",
    "Get details of a specific saved Live Discover query.",
    { tenant_id: z.string().describe("Tenant UUID"), query_id: z.string().describe("Saved query UUID") },
    async ({ tenant_id, query_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/live-discover/v1/queries/${query_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── sophos_list_live_query_categories ───────────────────────────────
  server.tool(
    "sophos_list_live_query_categories",
    "List Live Discover query categories.",
    { tenant_id: z.string().describe("Tenant UUID") },
    async ({ tenant_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/live-discover/v1/queries/categories`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── sophos_get_live_query_category ─────────────────────────────────
  server.tool(
    "sophos_get_live_query_category",
    "Get details for a specific Live Discover query category.",
    { tenant_id: z.string().describe("Tenant UUID"), category_id: z.string().describe("Category UUID") },
    async ({ tenant_id, category_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/live-discover/v1/queries/categories/${category_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── sophos_list_live_query_runs ────────────────────────────────────
  server.tool(
    "sophos_list_live_query_runs",
    "List all Live Discover query runs (history).",
    { tenant_id: z.string().describe("Tenant UUID"), page_size: z.number().optional().default(50) },
    async ({ tenant_id, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/live-discover/v1/queries/runs`, { tenantId: tenant_id, params: { pageSize: page_size } });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── sophos_get_live_query_endpoint_statuses ─────────────────────────
  server.tool(
    "sophos_get_live_query_endpoint_statuses",
    "Get per-endpoint status for a Live Discover query run.",
    { tenant_id: z.string().describe("Tenant UUID"), run_id: z.string().describe("Query run UUID") },
    async ({ tenant_id, run_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/live-discover/v1/queries/runs/${run_id}/endpoints`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );
}
