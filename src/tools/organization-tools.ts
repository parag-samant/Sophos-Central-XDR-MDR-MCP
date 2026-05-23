import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

export function registerOrganizationTools(server: McpServer): void {
  server.tool(
    "sophos_org_list_tenants",
    "List tenants under this organization. Use this if your identity type is 'organization' instead of 'partner'.",
    {
      page_size: z.number().optional().default(100).describe("Results per page"),
      page_key: z.string().optional().describe("Pagination key"),
    },
    async ({ page_size, page_key }) => {
      try {
        const whoami = await tenantRouter.getWhoAmI();
        const params: Record<string, string | number> = { pageSize: page_size };
        if (page_key) params.pageFromKey = page_key;
        const response = await sophosClient.get(
          `https://api.central.sophos.com/organization/v1/tenants`,
          { partnerId: whoami.id, params }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_org_get_tenant",
    "Get details for a specific organization tenant.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
    },
    async ({ tenant_id }) => {
      try {
        const whoami = await tenantRouter.getWhoAmI();
        const response = await sophosClient.get(
          `https://api.central.sophos.com/organization/v1/tenants/${tenant_id}`,
          { partnerId: whoami.id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );
}
