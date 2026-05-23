import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

export function registerTenantAdminTools(server: McpServer): void {
  // ===== TENANT-LEVEL ADMINS =====

  server.tool(
    "sophos_get_tenant_admin",
    "Get details for a specific tenant administrator.",
    { tenant_id: z.string().describe("Tenant UUID"), admin_id: z.string().describe("Admin UUID") },
    async ({ tenant_id, admin_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/common/v1/admins/${admin_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  server.tool(
    "sophos_create_tenant_admin",
    "Create an administrator for a specific tenant.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      first_name: z.string().describe("Admin first name"),
      last_name: z.string().describe("Admin last name"),
      email: z.string().describe("Admin email address"),
      role_id: z.string().describe("Role UUID to assign"),
    },
    async ({ tenant_id, first_name, last_name, email, role_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.post(`${apiHost}/common/v1/admins`, { firstName: first_name, lastName: last_name, email, roleAssignments: [{ roleId: role_id }] }, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  server.tool(
    "sophos_delete_tenant_admin",
    "Delete an administrator from a tenant.",
    { tenant_id: z.string().describe("Tenant UUID"), admin_id: z.string().describe("Admin UUID to delete") },
    async ({ tenant_id, admin_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(`${apiHost}/common/v1/admins/${admin_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  server.tool(
    "sophos_list_admin_role_assignments",
    "List role assignments for a specific admin.",
    { tenant_id: z.string().describe("Tenant UUID"), admin_id: z.string().describe("Admin UUID") },
    async ({ tenant_id, admin_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/common/v1/admins/${admin_id}/role-assignments`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  server.tool(
    "sophos_create_admin_role_assignment",
    "Assign a role to a tenant admin.",
    { tenant_id: z.string().describe("Tenant UUID"), admin_id: z.string().describe("Admin UUID"), role_id: z.string().describe("Role UUID to assign") },
    async ({ tenant_id, admin_id, role_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.post(`${apiHost}/common/v1/admins/${admin_id}/role-assignments`, { roleId: role_id }, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  server.tool(
    "sophos_delete_role_assignment",
    "Remove a role assignment.",
    { tenant_id: z.string().describe("Tenant UUID"), assignment_id: z.string().describe("Role assignment UUID") },
    async ({ tenant_id, assignment_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(`${apiHost}/common/v1/role-assignments/${assignment_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ===== TENANT-LEVEL ROLES =====

  server.tool(
    "sophos_list_tenant_roles",
    "List all roles available in a tenant.",
    { tenant_id: z.string().describe("Tenant UUID") },
    async ({ tenant_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/common/v1/roles`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  server.tool(
    "sophos_get_tenant_role",
    "Get details for a specific tenant role.",
    { tenant_id: z.string().describe("Tenant UUID"), role_id: z.string().describe("Role UUID") },
    async ({ tenant_id, role_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/common/v1/roles/${role_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  server.tool(
    "sophos_create_tenant_role",
    "Create a custom role in a tenant.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      name: z.string().describe("Role name"),
      description: z.string().optional().describe("Role description"),
      permission_set_ids: z.string().describe("Comma-separated permission set UUIDs"),
    },
    async ({ tenant_id, name, description, permission_set_ids }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = { name, permissionSets: permission_set_ids.split(",").map(id => ({ id: id.trim() })) };
        if (description) body.description = description;
        const response = await sophosClient.post(`${apiHost}/common/v1/roles`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  server.tool(
    "sophos_delete_tenant_role",
    "Delete a custom role from a tenant.",
    { tenant_id: z.string().describe("Tenant UUID"), role_id: z.string().describe("Role UUID to delete") },
    async ({ tenant_id, role_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(`${apiHost}/common/v1/roles/${role_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 11. List Tenant Permission Sets
  server.tool(
    "sophos_list_tenant_permission_sets",
    "List all permission sets available at the tenant level for role creation.",
    { tenant_id: z.string().describe("Tenant UUID") },
    async ({ tenant_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/common/v1/roles/permission-sets`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 12. Update Tenant Role
  server.tool(
    "sophos_update_tenant_role",
    "Update a tenant-level custom role's name, description, or permissions.",
    { tenant_id: z.string().describe("Tenant UUID"), role_id: z.string().describe("Role UUID"), name: z.string().optional(), description: z.string().optional() },
    async ({ tenant_id, role_id, name, description }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = {};
        if (name) body.name = name;
        if (description) body.description = description;
        const response = await sophosClient.patch(`${apiHost}/common/v1/roles/${role_id}`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );
}
