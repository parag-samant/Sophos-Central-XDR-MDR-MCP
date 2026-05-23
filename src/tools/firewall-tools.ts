import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

export function registerFirewallTools(server: McpServer): void {
  // 1. List Firewalls
  server.tool(
    "sophos_list_firewalls",
    "List all managed firewalls in a Sophos Central tenant.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      page_size: z.number().optional().default(50).describe("Number of results per page"),
    },
    async ({ tenant_id, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/firewall/v1/firewalls`,
          {
            tenantId: tenant_id,
            params: { pageSize: page_size },
          }
        );
        return {
          content: [{ type: "text", text: JSON.stringify(response.data, null, 2) }],
        };
      } catch (error) {
        return {
          content: [{ type: "text", text: `Error listing firewalls: ${error instanceof Error ? error.message : String(error)}` }],
          isError: true,
        };
      }
    }
  );

  // 2. Get Firewall
  server.tool(
    "sophos_get_firewall",
    "Get details for a specific firewall.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      firewall_id: z.string().describe("Firewall UUID"),
    },
    async ({ tenant_id, firewall_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/firewall/v1/firewalls/${firewall_id}`,
          { tenantId: tenant_id }
        );
        return {
          content: [{ type: "text", text: JSON.stringify(response.data, null, 2) }],
        };
      } catch (error) {
        return {
          content: [{ type: "text", text: `Error getting firewall: ${error instanceof Error ? error.message : String(error)}` }],
          isError: true,
        };
      }
    }
  );

  // 3. List Firewall Groups
  server.tool(
    "sophos_list_firewall_groups",
    "List all firewall groups in a tenant.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
    },
    async ({ tenant_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/firewall/v1/firewall-groups`,
          { tenantId: tenant_id }
        );
        return {
          content: [{ type: "text", text: JSON.stringify(response.data, null, 2) }],
        };
      } catch (error) {
        return {
          content: [{ type: "text", text: `Error listing firewall groups: ${error instanceof Error ? error.message : String(error)}` }],
          isError: true,
        };
      }
    }
  );

  // 4. Get Firewall Group
  server.tool(
    "sophos_get_firewall_group",
    "Get details for a specific firewall group.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      group_id: z.string().describe("Firewall group UUID"),
    },
    async ({ tenant_id, group_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/firewall/v1/firewall-groups/${group_id}`,
          { tenantId: tenant_id }
        );
        return {
          content: [{ type: "text", text: JSON.stringify(response.data, null, 2) }],
        };
      } catch (error) {
        return {
          content: [{ type: "text", text: `Error getting firewall group: ${error instanceof Error ? error.message : String(error)}` }],
          isError: true,
        };
      }
    }
  );

  // 5. Approve Firewall
  server.tool(
    "sophos_approve_firewall",
    "Approve a pending firewall for Sophos Central management.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      firewall_id: z.string().describe("Firewall UUID to approve"),
    },
    async ({ tenant_id, firewall_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.post(
          `${apiHost}/firewall/v1/firewalls/${firewall_id}/action`,
          { action: "approveManagement" },
          { tenantId: tenant_id }
        );
        return {
          content: [{ type: "text", text: JSON.stringify(response.data, null, 2) }],
        };
      } catch (error) {
        return {
          content: [{ type: "text", text: `Error approving firewall: ${error instanceof Error ? error.message : String(error)}` }],
          isError: true,
        };
      }
    }
  );

  // 6. Update Firewall
  server.tool(
    "sophos_update_firewall",
    "Update a firewall's attributes (name, etc.).",
    { tenant_id: z.string().describe("Tenant UUID"), firewall_id: z.string().describe("Firewall UUID"), name: z.string().optional().describe("Updated name") },
    async ({ tenant_id, firewall_id, name }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = {};
        if (name) body.name = name;
        const response = await sophosClient.patch(`${apiHost}/firewall/v1/firewalls/${firewall_id}`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 7. Delete Firewall
  server.tool(
    "sophos_delete_firewall",
    "Remove a firewall from Sophos Central management.",
    { tenant_id: z.string().describe("Tenant UUID"), firewall_id: z.string().describe("Firewall UUID") },
    async ({ tenant_id, firewall_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(`${apiHost}/firewall/v1/firewalls/${firewall_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 8. Create Firewall Group
  server.tool(
    "sophos_create_firewall_group",
    "Create a new firewall group.",
    { tenant_id: z.string().describe("Tenant UUID"), name: z.string().describe("Group name"), description: z.string().optional().describe("Group description") },
    async ({ tenant_id, name, description }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = { name };
        if (description) body.description = description;
        const response = await sophosClient.post(`${apiHost}/firewall/v1/firewall-groups`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 9. Update Firewall Group
  server.tool(
    "sophos_update_firewall_group",
    "Update a firewall group.",
    { tenant_id: z.string().describe("Tenant UUID"), group_id: z.string().describe("Group UUID"), name: z.string().optional(), description: z.string().optional() },
    async ({ tenant_id, group_id, name, description }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = {};
        if (name) body.name = name;
        if (description) body.description = description;
        const response = await sophosClient.patch(`${apiHost}/firewall/v1/firewall-groups/${group_id}`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 10. Delete Firewall Group
  server.tool(
    "sophos_delete_firewall_group",
    "Delete a firewall group.",
    { tenant_id: z.string().describe("Tenant UUID"), group_id: z.string().describe("Group UUID") },
    async ({ tenant_id, group_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(`${apiHost}/firewall/v1/firewall-groups/${group_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 11. Check Firmware Upgrades
  server.tool(
    "sophos_check_firmware_upgrades",
    "Check if firmware upgrades are available for managed firewalls.",
    { tenant_id: z.string().describe("Tenant UUID"), firewall_ids: z.string().describe("Comma-separated firewall UUIDs to check") },
    async ({ tenant_id, firewall_ids }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const ids = firewall_ids.split(",").map(id => id.trim());
        const response = await sophosClient.post(`${apiHost}/firewall/v1/firewalls/actions/firmware-upgrade-check`, { ids }, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 12. Apply Firmware Upgrade
  server.tool(
    "sophos_apply_firmware_upgrade",
    "Apply firmware upgrades to managed firewalls.",
    { tenant_id: z.string().describe("Tenant UUID"), firewall_ids: z.string().describe("Comma-separated firewall UUIDs to upgrade") },
    async ({ tenant_id, firewall_ids }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const ids = firewall_ids.split(",").map(id => id.trim());
        const response = await sophosClient.post(`${apiHost}/firewall/v1/firewalls/actions/firmware-upgrade`, { ids }, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 13. Get Firewall Group Sync Status
  server.tool(
    "sophos_get_firewall_group_sync_status",
    "Get synchronization status of firewalls in a firewall group.",
    { tenant_id: z.string().describe("Tenant UUID"), group_id: z.string().describe("Firewall group UUID") },
    async ({ tenant_id, group_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/firewall/v1/firewall-groups/${group_id}/firewalls/sync-status`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 14. Cancel Firmware Upgrade
  server.tool(
    "sophos_cancel_firmware_upgrade",
    "Cancel a pending firmware upgrade for managed firewalls.",
    { tenant_id: z.string().describe("Tenant UUID"), firewall_ids: z.string().describe("Comma-separated firewall UUIDs") },
    async ({ tenant_id, firewall_ids }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const ids = firewall_ids.split(",").map(id => id.trim());
        const response = await sophosClient.delete(`${apiHost}/firewall/v1/firewalls/actions/firmware-upgrade`, { tenantId: tenant_id, data: { ids } });
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );
}
