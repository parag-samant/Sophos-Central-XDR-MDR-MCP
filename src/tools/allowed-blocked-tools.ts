import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

export function registerAllowedBlockedTools(server: McpServer): void {
  // ===== ALLOWED ITEMS =====

  server.tool(
    "sophos_list_allowed_items",
    "List all globally allowed items (SHA256 hashes, certificates, paths) for a tenant.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      page_size: z.number().optional().default(50).describe("Results per page"),
      page_key: z.string().optional().describe("Pagination key from previous response"),
    },
    async ({ tenant_id, page_size, page_key }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const params: Record<string, string | number> = { pageSize: page_size };
        if (page_key) params.pageFromKey = page_key;
        const response = await sophosClient.get(
          `${apiHost}/endpoint/v1/settings/allowed-items`,
          { tenantId: tenant_id, params }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_get_allowed_item",
    "Get details for a specific allowed item.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      allowed_item_id: z.string().describe("Allowed item UUID"),
    },
    async ({ tenant_id, allowed_item_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/endpoint/v1/settings/allowed-items/${allowed_item_id}`,
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_create_allowed_item",
    "Add a new globally allowed item (SHA256 hash, certificate, or path).",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      type: z.enum(["sha256", "certificateSigner", "path"]).describe("Type of allowed item"),
      comment: z.string().describe("Reason for allowing this item"),
      property: z.string().describe("The value to allow (SHA256 hash, certificate signer, or file path)"),
      origin_endpoint_id: z.string().optional().describe("Endpoint ID where the item was originally detected"),
    },
    async ({ tenant_id, type, comment, property, origin_endpoint_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = {
          type,
          comment,
          properties: { [type === "sha256" ? "sha256" : type === "certificateSigner" ? "certificateSigner" : "fileName"]: property },
        };
        if (origin_endpoint_id) body.originEndpointId = origin_endpoint_id;
        const response = await sophosClient.post(
          `${apiHost}/endpoint/v1/settings/allowed-items`,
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
    "sophos_update_allowed_item",
    "Update an existing allowed item's comment.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      allowed_item_id: z.string().describe("Allowed item UUID"),
      comment: z.string().describe("Updated comment/reason"),
    },
    async ({ tenant_id, allowed_item_id, comment }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.patch(
          `${apiHost}/endpoint/v1/settings/allowed-items/${allowed_item_id}`,
          { comment },
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_delete_allowed_item",
    "Delete a globally allowed item.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      allowed_item_id: z.string().describe("Allowed item UUID to delete"),
    },
    async ({ tenant_id, allowed_item_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(
          `${apiHost}/endpoint/v1/settings/allowed-items/${allowed_item_id}`,
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ===== BLOCKED ITEMS =====

  server.tool(
    "sophos_list_blocked_items",
    "List all globally blocked items (SHA256 hashes) for a tenant.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      page_size: z.number().optional().default(50).describe("Results per page"),
      page_key: z.string().optional().describe("Pagination key"),
    },
    async ({ tenant_id, page_size, page_key }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const params: Record<string, string | number> = { pageSize: page_size };
        if (page_key) params.pageFromKey = page_key;
        const response = await sophosClient.get(
          `${apiHost}/endpoint/v1/settings/blocked-items`,
          { tenantId: tenant_id, params }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_get_blocked_item",
    "Get details for a specific blocked item.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      blocked_item_id: z.string().describe("Blocked item UUID"),
    },
    async ({ tenant_id, blocked_item_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/endpoint/v1/settings/blocked-items/${blocked_item_id}`,
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_create_blocked_item",
    "Block an item by SHA256 hash globally.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      type: z.literal("sha256").describe("Block type (sha256)"),
      sha256: z.string().describe("SHA256 hash of the item to block"),
      comment: z.string().describe("Reason for blocking"),
    },
    async ({ tenant_id, type, sha256, comment }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.post(
          `${apiHost}/endpoint/v1/settings/blocked-items`,
          { type, properties: { sha256 }, comment },
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_delete_blocked_item",
    "Remove a globally blocked item.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      blocked_item_id: z.string().describe("Blocked item UUID to delete"),
    },
    async ({ tenant_id, blocked_item_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(
          `${apiHost}/endpoint/v1/settings/blocked-items/${blocked_item_id}`,
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );
}
