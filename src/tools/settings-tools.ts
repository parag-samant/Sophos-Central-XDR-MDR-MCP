import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

export function registerSettingsTools(server: McpServer): void {
  // 1. Get Global Settings (Tamper Protection)
  server.tool(
    "sophos_get_global_settings",
    "Get global tamper protection settings for a tenant.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
    },
    async ({ tenant_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/endpoint/v1/settings/tamper-protection`,
          { tenantId: tenant_id }
        );
        return {
          content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }],
        };
      } catch (error) {
        return {
          content: [{ type: "text" as const, text: `Error getting global settings: ${error instanceof Error ? error.message : String(error)}` }],
          isError: true,
        };
      }
    }
  );

  // 2. List Exclusions
  server.tool(
    "sophos_list_exclusions",
    "List scanning exclusions for a tenant.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      page_size: z.number().optional().default(50).describe("Results per page"),
    },
    async ({ tenant_id, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/endpoint/v1/settings/exclusions/scanning`,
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
          content: [{ type: "text" as const, text: `Error listing exclusions: ${error instanceof Error ? error.message : String(error)}` }],
          isError: true,
        };
      }
    }
  );

  // 3. Create Exclusion
  server.tool(
    "sophos_create_exclusion",
    "Create a new scanning exclusion for a tenant.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      type: z.enum(["path", "process", "web", "pua", "amsi", "behavioral", "lockdown"])
        .describe("Exclusion type"),
      value: z.string().describe("Exclusion value (file path, process name, URL, etc.)"),
      description: z.string().optional().describe("Description of this exclusion"),
      scan_mode: z.enum(["onDemandAndOnAccess", "onDemand", "onAccess"]).optional()
        .describe("When the exclusion applies"),
    },
    async ({ tenant_id, type, value, description, scan_mode }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = { type, value };
        if (description) body.description = description;
        if (scan_mode) body.scanMode = scan_mode;

        const response = await sophosClient.post(
          `${apiHost}/endpoint/v1/settings/exclusions/scanning`,
          body,
          { tenantId: tenant_id }
        );
        return {
          content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }],
        };
      } catch (error) {
        return {
          content: [{ type: "text" as const, text: `Error creating exclusion: ${error instanceof Error ? error.message : String(error)}` }],
          isError: true,
        };
      }
    }
  );

  // 4. Delete Exclusion
  server.tool(
    "sophos_delete_exclusion",
    "Delete a scanning exclusion.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      exclusion_id: z.string().describe("Exclusion UUID to delete"),
    },
    async ({ tenant_id, exclusion_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(
          `${apiHost}/endpoint/v1/settings/exclusions/scanning/${exclusion_id}`,
          { tenantId: tenant_id }
        );
        return {
          content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }],
        };
      } catch (error) {
        return {
          content: [{ type: "text" as const, text: `Error deleting exclusion: ${error instanceof Error ? error.message : String(error)}` }],
          isError: true,
        };
      }
    }
  );

  // 5. List Web Control Local Sites
  server.tool(
    "sophos_list_web_control_local_sites",
    "List Web Control local site overrides for a tenant.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
    },
    async ({ tenant_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/endpoint/v1/settings/web-control/local-sites`,
          { tenantId: tenant_id }
        );
        return {
          content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }],
        };
      } catch (error) {
        return {
          content: [{ type: "text" as const, text: `Error listing web control sites: ${error instanceof Error ? error.message : String(error)}` }],
          isError: true,
        };
      }
    }
  );

  // 6. Update Global Tamper Protection Settings
  server.tool(
    "sophos_update_tamper_protection",
    "Update global tamper protection settings for a tenant.",
    { tenant_id: z.string().describe("Tenant UUID"), enabled: z.boolean().describe("Enable or disable global tamper protection") },
    async ({ tenant_id, enabled }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.patch(`${apiHost}/endpoint/v1/settings/tamper-protection`, { enabled }, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 7. Get Specific Scanning Exclusion
  server.tool(
    "sophos_get_exclusion",
    "Get details for a specific scanning exclusion.",
    { tenant_id: z.string().describe("Tenant UUID"), exclusion_id: z.string().describe("Exclusion UUID") },
    async ({ tenant_id, exclusion_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/endpoint/v1/settings/exclusions/scanning/${exclusion_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 8. Update Scanning Exclusion
  server.tool(
    "sophos_update_exclusion",
    "Update a scanning exclusion.",
    { tenant_id: z.string().describe("Tenant UUID"), exclusion_id: z.string().describe("Exclusion UUID"), value: z.string().optional(), description: z.string().optional(), scan_mode: z.enum(["onDemandAndOnAccess", "onDemand", "onAccess"]).optional() },
    async ({ tenant_id, exclusion_id, value, description, scan_mode }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = {};
        if (value) body.value = value;
        if (description) body.description = description;
        if (scan_mode) body.scanMode = scan_mode;
        const response = await sophosClient.patch(`${apiHost}/endpoint/v1/settings/exclusions/scanning/${exclusion_id}`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 9. Create Web Control Local Site
  server.tool(
    "sophos_create_web_control_local_site",
    "Create a web control local site override (allow/block a URL).",
    { tenant_id: z.string().describe("Tenant UUID"), url: z.string().describe("URL/domain to add"), category_id: z.string().describe("Web control category UUID"), tags: z.string().optional().describe("Comma-separated tags") },
    async ({ tenant_id, url, category_id, tags }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = { url, categoryId: category_id };
        if (tags) body.tags = tags.split(",").map(t => t.trim());
        const response = await sophosClient.post(`${apiHost}/endpoint/v1/settings/web-control/local-sites`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 10. Get Web Control Local Site
  server.tool(
    "sophos_get_web_control_local_site",
    "Get details for a specific web control local site override.",
    { tenant_id: z.string().describe("Tenant UUID"), local_site_id: z.string().describe("Local site UUID") },
    async ({ tenant_id, local_site_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/endpoint/v1/settings/web-control/local-sites/${local_site_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 11. Update Web Control Local Site
  server.tool(
    "sophos_update_web_control_local_site",
    "Update a web control local site override.",
    { tenant_id: z.string().describe("Tenant UUID"), local_site_id: z.string().describe("Local site UUID"), url: z.string().optional(), category_id: z.string().optional() },
    async ({ tenant_id, local_site_id, url, category_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = {};
        if (url) body.url = url;
        if (category_id) body.categoryId = category_id;
        const response = await sophosClient.patch(`${apiHost}/endpoint/v1/settings/web-control/local-sites/${local_site_id}`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 12. Delete Web Control Local Site
  server.tool(
    "sophos_delete_web_control_local_site",
    "Delete a web control local site override.",
    { tenant_id: z.string().describe("Tenant UUID"), local_site_id: z.string().describe("Local site UUID") },
    async ({ tenant_id, local_site_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(`${apiHost}/endpoint/v1/settings/web-control/local-sites/${local_site_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 13. List Web Control Categories
  server.tool(
    "sophos_list_web_control_categories",
    "List web control categories available for URL filtering.",
    { tenant_id: z.string().describe("Tenant UUID") },
    async ({ tenant_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/endpoint/v1/settings/web-control/categories`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 14. Assign Endpoint Tags
  server.tool(
    "sophos_assign_endpoint_tags",
    "Assign tags to endpoints for organization and policy targeting.",
    { tenant_id: z.string().describe("Tenant UUID"), endpoint_ids: z.string().describe("Comma-separated endpoint UUIDs"), tag_name: z.string().describe("Tag name to assign") },
    async ({ tenant_id, endpoint_ids, tag_name }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const ids = endpoint_ids.split(",").map(id => id.trim());
        const response = await sophosClient.post(`${apiHost}/endpoint/v1/tags/assignment`, { endpoints: ids, tag: tag_name }, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );
}
