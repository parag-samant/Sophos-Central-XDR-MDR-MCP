import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

export function registerXdrTools(server: McpServer): void {
  // ── sophos_run_xdr_query ────────────────────────────────────────────
  server.tool(
    "sophos_run_xdr_query",
    "Run an ad-hoc XDR (Extended Detection and Response) SQL query against the Sophos data lake. Returns a run ID to poll for status and results.",
    {
      tenant_id: z.string().describe("The tenant ID to run the XDR query against"),
      query: z.string().describe("The SQL query string to execute"),
      from_date: z
        .string()
        .optional()
        .describe("Start of the query time range in ISO 8601 format"),
      to_date: z
        .string()
        .optional()
        .describe("End of the query time range in ISO 8601 format"),
      variables: z
        .string()
        .optional()
        .describe("JSON string of template variable key-value pairs to substitute into the query"),
    },
    async ({ tenant_id, query, from_date, to_date, variables }) => {
      const apiHost = await tenantRouter.getApiHost(tenant_id);

      const body: Record<string, unknown> = {
        adHocQuery: {
          template: query,
        },
      };

      if (from_date) body.from = from_date;
      if (to_date) body.to = to_date;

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
        `${apiHost}/xdr-query/v1/queries/runs`,
        body,
        { tenantId: tenant_id }
      );

      return {
        content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }],
      };
    }
  );

  // ── sophos_get_xdr_query_status ─────────────────────────────────────
  server.tool(
    "sophos_get_xdr_query_status",
    "Check the status of a previously submitted XDR query run.",
    {
      tenant_id: z.string().describe("The tenant ID the query was run against"),
      run_id: z.string().describe("The query run ID returned by sophos_run_xdr_query"),
    },
    async ({ tenant_id, run_id }) => {
      const apiHost = await tenantRouter.getApiHost(tenant_id);

      const response = await sophosClient.get(
        `${apiHost}/xdr-query/v1/queries/runs/${run_id}`,
        { tenantId: tenant_id }
      );

      return {
        content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }],
      };
    }
  );

  // ── sophos_get_xdr_query_results ────────────────────────────────────
  server.tool(
    "sophos_get_xdr_query_results",
    "Retrieve the results of a completed XDR query run. Supports pagination via page_size and offset.",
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
        `${apiHost}/xdr-query/v1/queries/runs/${run_id}/results`,
        { tenantId: tenant_id, params }
      );

      return {
        content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }],
      };
    }
  );

  // ── sophos_list_xdr_queries ─────────────────────────────────────────
  server.tool(
    "sophos_list_xdr_queries",
    "List saved/available XDR query templates for a tenant.",
    {
      tenant_id: z.string().describe("The tenant ID to list query templates for"),
    },
    async ({ tenant_id }) => {
      const apiHost = await tenantRouter.getApiHost(tenant_id);

      const response = await sophosClient.get(
        `${apiHost}/xdr-query/v1/queries`,
        { tenantId: tenant_id }
      );

      return {
        content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }],
      };
    }
  );

  // ── sophos_get_xdr_query ───────────────────────────────────────────
  server.tool(
    "sophos_get_xdr_query",
    "Get details for a specific saved XDR query template.",
    { tenant_id: z.string().describe("Tenant UUID"), query_id: z.string().describe("Saved query UUID") },
    async ({ tenant_id, query_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/xdr-query/v1/queries/${query_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── sophos_list_xdr_query_categories ────────────────────────────────
  server.tool(
    "sophos_list_xdr_query_categories",
    "List XDR query categories.",
    { tenant_id: z.string().describe("Tenant UUID") },
    async ({ tenant_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/xdr-query/v1/queries/categories`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── sophos_list_xdr_query_runs ─────────────────────────────────────
  server.tool(
    "sophos_list_xdr_query_runs",
    "List XDR query run history (with status and time filters).",
    { tenant_id: z.string().describe("Tenant UUID"), page_size: z.number().optional().default(50) },
    async ({ tenant_id, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/xdr-query/v1/queries/runs`, { tenantId: tenant_id, params: { pageSize: page_size } });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );
}
