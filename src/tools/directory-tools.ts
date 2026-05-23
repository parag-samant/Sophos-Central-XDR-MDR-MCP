import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

export function registerDirectoryTools(server: McpServer): void {
  // 1. List Users
  server.tool(
    "sophos_list_users",
    "List directory users in a Sophos Central tenant.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      search: z.string().optional().describe("Search string to filter users"),
      source_type: z.enum(["custom", "activeDirectory", "azureActiveDirectory"]).optional()
        .describe("Filter by directory source type"),
      page_size: z.number().optional().default(50).describe("Results per page"),
    },
    async ({ tenant_id, search, source_type, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const params: Record<string, string | number> = { pageSize: page_size };
        if (search) params.search = search;
        if (source_type) params.sourceType = source_type;

        const response = await sophosClient.get(
          `${apiHost}/common/v1/directory/users`,
          { tenantId: tenant_id, params }
        );
        return {
          content: [{ type: "text", text: JSON.stringify(response.data, null, 2) }],
        };
      } catch (error) {
        return {
          content: [{ type: "text", text: `Error listing users: ${error instanceof Error ? error.message : String(error)}` }],
          isError: true,
        };
      }
    }
  );

  // 2. Get User
  server.tool(
    "sophos_get_user",
    "Get details for a specific directory user.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      user_id: z.string().describe("User UUID"),
    },
    async ({ tenant_id, user_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/common/v1/directory/users/${user_id}`,
          { tenantId: tenant_id }
        );
        return {
          content: [{ type: "text", text: JSON.stringify(response.data, null, 2) }],
        };
      } catch (error) {
        return {
          content: [{ type: "text", text: `Error getting user: ${error instanceof Error ? error.message : String(error)}` }],
          isError: true,
        };
      }
    }
  );

  // 3. List User Groups
  server.tool(
    "sophos_list_user_groups",
    "List user groups in a tenant's directory.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      search: z.string().optional().describe("Search string to filter groups"),
      page_size: z.number().optional().default(50).describe("Results per page"),
    },
    async ({ tenant_id, search, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const params: Record<string, string | number> = { pageSize: page_size };
        if (search) params.search = search;

        const response = await sophosClient.get(
          `${apiHost}/common/v1/directory/user-groups`,
          { tenantId: tenant_id, params }
        );
        return {
          content: [{ type: "text", text: JSON.stringify(response.data, null, 2) }],
        };
      } catch (error) {
        return {
          content: [{ type: "text", text: `Error listing user groups: ${error instanceof Error ? error.message : String(error)}` }],
          isError: true,
        };
      }
    }
  );

  // 4. Get User Group
  server.tool(
    "sophos_get_user_group",
    "Get details for a specific user group.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      group_id: z.string().describe("User group UUID"),
    },
    async ({ tenant_id, group_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/common/v1/directory/user-groups/${group_id}`,
          { tenantId: tenant_id }
        );
        return {
          content: [{ type: "text", text: JSON.stringify(response.data, null, 2) }],
        };
      } catch (error) {
        return {
          content: [{ type: "text", text: `Error getting user group: ${error instanceof Error ? error.message : String(error)}` }],
          isError: true,
        };
      }
    }
  );

  // 5. Create User
  server.tool(
    "sophos_create_user",
    "Create a new directory user in a tenant.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      first_name: z.string().describe("First name"),
      last_name: z.string().describe("Last name"),
      email: z.string().describe("Email address"),
      exchange_login: z.string().optional().describe("Exchange login (optional)"),
    },
    async ({ tenant_id, first_name, last_name, email, exchange_login }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = { firstName: first_name, lastName: last_name, email };
        if (exchange_login) body.exchangeLogin = exchange_login;
        const response = await sophosClient.post(`${apiHost}/common/v1/directory/users`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 6. Update User
  server.tool(
    "sophos_update_user",
    "Update a directory user's details.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      user_id: z.string().describe("User UUID"),
      first_name: z.string().optional().describe("Updated first name"),
      last_name: z.string().optional().describe("Updated last name"),
      email: z.string().optional().describe("Updated email"),
    },
    async ({ tenant_id, user_id, first_name, last_name, email }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = {};
        if (first_name) body.firstName = first_name;
        if (last_name) body.lastName = last_name;
        if (email) body.email = email;
        const response = await sophosClient.patch(`${apiHost}/common/v1/directory/users/${user_id}`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 7. Delete User
  server.tool(
    "sophos_delete_user",
    "Delete a directory user.",
    { tenant_id: z.string().describe("Tenant UUID"), user_id: z.string().describe("User UUID") },
    async ({ tenant_id, user_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(`${apiHost}/common/v1/directory/users/${user_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 8. Create User Group
  server.tool(
    "sophos_create_user_group",
    "Create a new directory user group.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      name: z.string().describe("Group name"),
      description: z.string().optional().describe("Group description"),
    },
    async ({ tenant_id, name, description }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = { name };
        if (description) body.description = description;
        const response = await sophosClient.post(`${apiHost}/common/v1/directory/user-groups`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 9. Update User Group
  server.tool(
    "sophos_update_user_group",
    "Update a directory user group.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      group_id: z.string().describe("User group UUID"),
      name: z.string().optional().describe("Updated name"),
      description: z.string().optional().describe("Updated description"),
    },
    async ({ tenant_id, group_id, name, description }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = {};
        if (name) body.name = name;
        if (description) body.description = description;
        const response = await sophosClient.patch(`${apiHost}/common/v1/directory/user-groups/${group_id}`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 10. Delete User Group
  server.tool(
    "sophos_delete_user_group",
    "Delete a directory user group.",
    { tenant_id: z.string().describe("Tenant UUID"), group_id: z.string().describe("User group UUID") },
    async ({ tenant_id, group_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(`${apiHost}/common/v1/directory/user-groups/${group_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 11. Add User to Groups
  server.tool(
    "sophos_add_user_to_groups",
    "Add a user to one or more user groups.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      user_id: z.string().describe("User UUID"),
      group_ids: z.string().describe("Comma-separated group UUIDs to add the user to"),
    },
    async ({ tenant_id, user_id, group_ids }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const ids = group_ids.split(",").map(id => id.trim());
        const response = await sophosClient.post(`${apiHost}/common/v1/directory/users/${user_id}/groups`, { ids }, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── 12. List Users in a Specific Group ─────────────────────────────
  server.tool(
    "sophos_list_users_in_group",
    "List all users that are members of a specific user group.",
    { tenant_id: z.string().describe("Tenant UUID"), group_id: z.string().describe("User group UUID"), page_size: z.number().optional().default(50) },
    async ({ tenant_id, group_id, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/common/v1/directory/user-groups/${group_id}/users`, { tenantId: tenant_id, params: { pageSize: page_size } });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );
}
