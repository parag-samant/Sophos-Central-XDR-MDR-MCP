import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

export function registerSoftwareTools(server: McpServer): void {
  // 1. List Downloads
  server.tool(
    "sophos_list_downloads",
    "Get available software installer download links for a tenant. Returns URLs for licensed Sophos products.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
    },
    async ({ tenant_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/endpoint/v1/downloads`,
          { tenantId: tenant_id }
        );
        return {
          content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }],
        };
      } catch (error) {
        return {
          content: [{ type: "text" as const, text: `Error listing downloads: ${error instanceof Error ? error.message : String(error)}` }],
          isError: true,
        };
      }
    }
  );

  // 2. List Software Packages
  server.tool(
    "sophos_list_software_packages",
    "List installed/available software packages for endpoints in a tenant.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      page_size: z.number().optional().default(50).describe("Results per page"),
    },
    async ({ tenant_id, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/endpoint/v1/software/packages`,
          {
            tenantId: tenant_id,
            params: { pageSize: page_size },
          }
        );
        return {
          content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }],
        };
      } catch (error) {
        return {
          content: [{ type: "text" as const, text: `Error listing software packages: ${error instanceof Error ? error.message : String(error)}` }],
          isError: true,
        };
      }
    }
  );
}
