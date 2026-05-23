import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";
import type {
  PaginatedResponse,
  Tenant,
  PartnerAdmin,
  PartnerRole,
  BillingUsage,
} from "../types/sophos-types.js";

const GLOBAL_API_URL = "https://api.central.sophos.com";

/**
 * Register partner-level management tools (tenants, admins, roles, billing).
 */
export function registerPartnerTools(server: McpServer): void {
  // ── sophos_list_tenants ──────────────────────────────────────────────
  server.tool(
    "sophos_list_tenants",
    "List all tenants managed by this Sophos Central Partner account. " +
      "Returns tenant ID, name, data region, billing type, and regional API host for each tenant.",
    {
      page_size: z
        .number()
        .int()
        .min(1)
        .max(1000)
        .optional()
        .describe("Number of tenants per page (default 100, max 1000)"),
    },
    async ({ page_size }) => {
      try {
        const tenants = await tenantRouter.listTenants(page_size ?? 100);

        const results = tenants.map((t) => ({
          id: t.id,
          name: t.name || t.showAs,
          dataRegion: t.dataRegion,
          dataGeography: t.dataGeography,
          billingType: t.billingType,
          status: t.status,
          apiHost: t.apiHost,
        }));

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(
                {
                  total: results.length,
                  tenants: results,
                },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error);
        console.error(`[sophos-mcp] List tenants error: ${message}`);
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify({ success: false, error: message }, null, 2),
            },
          ],
          isError: true,
        };
      }
    }
  );

  // ── sophos_get_tenant ────────────────────────────────────────────────
  server.tool(
    "sophos_get_tenant",
    "Get details for a specific managed tenant by ID, including its regional API host.",
    {
      tenant_id: z
        .string()
        .uuid()
        .describe("The unique ID (UUID) of the tenant to retrieve"),
    },
    async ({ tenant_id }) => {
      try {
        const tenant = await tenantRouter.getTenant(tenant_id);

        if (!tenant) {
          return {
            content: [
              {
                type: "text" as const,
                text: JSON.stringify(
                  {
                    success: false,
                    error: `Tenant ${tenant_id} not found. Use sophos_list_tenants to see available tenants.`,
                  },
                  null,
                  2
                ),
              },
            ],
            isError: true,
          };
        }

        const apiHost = await tenantRouter.getApiHost(tenant_id);

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify({ ...tenant, apiHost }, null, 2),
            },
          ],
        };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error);
        console.error(`[sophos-mcp] Get tenant error: ${message}`);
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify({ success: false, error: message }, null, 2),
            },
          ],
          isError: true,
        };
      }
    }
  );

  // ── sophos_create_tenant ─────────────────────────────────────────────
  server.tool(
    "sophos_create_tenant",
    "Create a new tenant under this Sophos Central Partner account. " +
      "Requires tenant name, data geography, billing type, and primary contact details.",
    {
      name: z.string().min(1).describe("Display name for the new tenant"),
      data_geography: z
        .enum(["US", "EU", "CA", "AU", "JP", "BR"])
        .describe("Data residency geography for the tenant"),
      billing_type: z
        .enum(["trial", "usage"])
        .describe("Billing model: 'trial' for evaluation or 'usage' for production"),
      first_name: z.string().min(1).describe("Primary contact first name"),
      last_name: z.string().min(1).describe("Primary contact last name"),
      email: z.string().email().describe("Primary contact email address"),
      phone: z
        .string()
        .optional()
        .describe("Primary contact phone number (optional)"),
    },
    async ({ name, data_geography, billing_type, first_name, last_name, email, phone }) => {
      try {
        const partnerId = await tenantRouter.getId();

        const body: Record<string, unknown> = {
          name,
          dataGeography: data_geography,
          billingType: billing_type,
          contact: {
            firstName: first_name,
            lastName: last_name,
            email,
            ...(phone ? { phone } : {}),
          },
        };

        const response = await sophosClient.post<Tenant>(
          `${GLOBAL_API_URL}/partner/v1/tenants`,
          body,
          { partnerId }
        );

        // Clear tenant cache so the new tenant appears in subsequent list calls
        tenantRouter.clearCache();

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(
                {
                  success: true,
                  message: `Tenant '${name}' created successfully.`,
                  tenant: response.data,
                },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error);
        console.error(`[sophos-mcp] Create tenant error: ${message}`);
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify({ success: false, error: message }, null, 2),
            },
          ],
          isError: true,
        };
      }
    }
  );

  // ── sophos_list_admins ───────────────────────────────────────────────
  server.tool(
    "sophos_list_admins",
    "List all partner-level administrators for this Sophos Central Partner account.",
    {
      page_size: z
        .number()
        .int()
        .min(1)
        .max(1000)
        .optional()
        .describe("Number of admins per page (default 100)"),
    },
    async ({ page_size }) => {
      try {
        const partnerId = await tenantRouter.getId();

        const params: Record<string, string | number> = {};
        if (page_size) params.pageSize = page_size;

        const response = await sophosClient.get<PaginatedResponse<PartnerAdmin>>(
          `${GLOBAL_API_URL}/partner/v1/admins`,
          { partnerId, params }
        );

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(
                {
                  total: response.data.items?.length ?? 0,
                  admins: response.data.items ?? [],
                },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error);
        console.error(`[sophos-mcp] List admins error: ${message}`);
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify({ success: false, error: message }, null, 2),
            },
          ],
          isError: true,
        };
      }
    }
  );

  // ── sophos_create_admin ──────────────────────────────────────────────
  server.tool(
    "sophos_create_admin",
    "Create a new partner-level administrator. The admin will receive an invitation email.",
    {
      first_name: z.string().min(1).describe("Admin's first name"),
      last_name: z.string().min(1).describe("Admin's last name"),
      email: z.string().email().describe("Admin's email address (used for login)"),
      role_id: z
        .string()
        .uuid()
        .describe("Role ID to assign. Use sophos_list_roles to see available roles."),
    },
    async ({ first_name, last_name, email, role_id }) => {
      try {
        const partnerId = await tenantRouter.getId();

        const body = {
          firstName: first_name,
          lastName: last_name,
          email,
          roleAssignments: [{ roleId: role_id }],
        };

        const response = await sophosClient.post<PartnerAdmin>(
          `${GLOBAL_API_URL}/partner/v1/admins`,
          body,
          { partnerId }
        );

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(
                {
                  success: true,
                  message: `Admin '${first_name} ${last_name}' created. Invitation sent to ${email}.`,
                  admin: response.data,
                },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error);
        console.error(`[sophos-mcp] Create admin error: ${message}`);
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify({ success: false, error: message }, null, 2),
            },
          ],
          isError: true,
        };
      }
    }
  );

  // ── sophos_list_roles ────────────────────────────────────────────────
  server.tool(
    "sophos_list_roles",
    "List all available partner-level roles that can be assigned to administrators.",
    {},
    async () => {
      try {
        const partnerId = await tenantRouter.getId();

        const response = await sophosClient.get<PaginatedResponse<PartnerRole>>(
          `${GLOBAL_API_URL}/partner/v1/roles`,
          { partnerId }
        );

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(
                {
                  total: response.data.items?.length ?? 0,
                  roles: response.data.items ?? [],
                },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error);
        console.error(`[sophos-mcp] List roles error: ${message}`);
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify({ success: false, error: message }, null, 2),
            },
          ],
          isError: true,
        };
      }
    }
  );

  // ── sophos_get_billing_usage ─────────────────────────────────────────
  server.tool(
    "sophos_get_billing_usage",
    "Get billing usage data for a specific month. Shows per-tenant, per-product usage quantities.",
    {
      year: z
        .number()
        .int()
        .min(2000)
        .max(2100)
        .describe("Billing year (e.g. 2025)"),
      month: z
        .number()
        .int()
        .min(1)
        .max(12)
        .describe("Billing month (1-12)"),
    },
    async ({ year, month }) => {
      try {
        const partnerId = await tenantRouter.getId();

        const response = await sophosClient.get<BillingUsage>(
          `${GLOBAL_API_URL}/partner/v1/billing/usage/${year}/${month}`,
          { partnerId }
        );

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(
                {
                  year,
                  month,
                  usage: response.data,
                },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error);
        console.error(`[sophos-mcp] Billing usage error: ${message}`);
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify({ success: false, error: message }, null, 2),
            },
          ],
          isError: true,
        };
      }
    }
  );

  // ── sophos_list_tenant_admins ────────────────────────────────────────
  server.tool(
    "sophos_list_tenant_admins",
    "List all administrators for a specific tenant. Uses the tenant's regional API endpoint.",
    {
      tenant_id: z
        .string()
        .uuid()
        .describe("The unique ID (UUID) of the tenant whose admins to list"),
    },
    async ({ tenant_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);

        const response = await sophosClient.get<PaginatedResponse<PartnerAdmin>>(
          `${apiHost}/common/v1/admins`,
          { tenantId: tenant_id }
        );

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(
                {
                  tenantId: tenant_id,
                  total: response.data.items?.length ?? 0,
                  admins: response.data.items ?? [],
                },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error);
        console.error(`[sophos-mcp] List tenant admins error: ${message}`);
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify({ success: false, error: message }, null, 2),
            },
          ],
          isError: true,
        };
      }
    }
  );

  // ── sophos_get_partner_admin ─────────────────────────────────────────
  server.tool(
    "sophos_get_partner_admin",
    "Get details for a specific partner-level administrator.",
    { admin_id: z.string().describe("Partner admin UUID") },
    async ({ admin_id }) => {
      try {
        const partnerId = await tenantRouter.getId();
        const response = await sophosClient.get(`${GLOBAL_API_URL}/partner/v1/admins/${admin_id}`, { partnerId });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── sophos_list_partner_admin_role_assignments ───────────────────────
  server.tool(
    "sophos_list_partner_admin_role_assignments",
    "List role assignments for a specific partner admin.",
    { admin_id: z.string().describe("Partner admin UUID") },
    async ({ admin_id }) => {
      try {
        const partnerId = await tenantRouter.getId();
        const response = await sophosClient.get(`${GLOBAL_API_URL}/partner/v1/admins/${admin_id}/role-assignments`, { partnerId });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── sophos_create_partner_admin_role_assignment ──────────────────────
  server.tool(
    "sophos_create_partner_admin_role_assignment",
    "Assign a role to a partner admin.",
    { admin_id: z.string().describe("Partner admin UUID"), role_id: z.string().describe("Role UUID to assign") },
    async ({ admin_id, role_id }) => {
      try {
        const partnerId = await tenantRouter.getId();
        const response = await sophosClient.post(`${GLOBAL_API_URL}/partner/v1/admins/${admin_id}/role-assignments`, { roleId: role_id }, { partnerId });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── sophos_get_partner_role ──────────────────────────────────────────
  server.tool(
    "sophos_get_partner_role",
    "Get details for a specific partner role.",
    { role_id: z.string().describe("Partner role UUID") },
    async ({ role_id }) => {
      try {
        const partnerId = await tenantRouter.getId();
        const response = await sophosClient.get(`${GLOBAL_API_URL}/partner/v1/roles/${role_id}`, { partnerId });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── sophos_update_partner_role ───────────────────────────────────────
  server.tool(
    "sophos_update_partner_role",
    "Update a partner role's name or description.",
    { role_id: z.string().describe("Partner role UUID"), name: z.string().optional(), description: z.string().optional() },
    async ({ role_id, name, description }) => {
      try {
        const partnerId = await tenantRouter.getId();
        const body: Record<string, unknown> = {};
        if (name) body.name = name;
        if (description) body.description = description;
        const response = await sophosClient.patch(`${GLOBAL_API_URL}/partner/v1/roles/${role_id}`, body, { partnerId });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── sophos_delete_partner_role ───────────────────────────────────────
  server.tool(
    "sophos_delete_partner_role",
    "Delete a partner role.",
    { role_id: z.string().describe("Partner role UUID to delete") },
    async ({ role_id }) => {
      try {
        const partnerId = await tenantRouter.getId();
        const response = await sophosClient.delete(`${GLOBAL_API_URL}/partner/v1/roles/${role_id}`, { partnerId });
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── sophos_list_permission_sets ──────────────────────────────────────
  server.tool(
    "sophos_list_permission_sets",
    "List all available permission sets that can be used when creating roles.",
    {},
    async () => {
      try {
        const partnerId = await tenantRouter.getId();
        const response = await sophosClient.get(`${GLOBAL_API_URL}/partner/v1/roles/permission-sets`, { partnerId });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── sophos_delete_partner_admin ─────────────────────────────────────
  server.tool(
    "sophos_delete_partner_admin",
    "Delete a partner-level administrator.",
    { admin_id: z.string().describe("Partner admin UUID to delete") },
    async ({ admin_id }) => {
      try {
        const partnerId = await tenantRouter.getId();
        const response = await sophosClient.delete(`${GLOBAL_API_URL}/partner/v1/admins/${admin_id}`, { partnerId });
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── sophos_delete_partner_admin_role_assignment ──────────────────────
  server.tool(
    "sophos_delete_partner_admin_role_assignment",
    "Remove a role assignment from a partner admin.",
    { admin_id: z.string().describe("Partner admin UUID"), assignment_id: z.string().describe("Role assignment UUID to delete") },
    async ({ admin_id, assignment_id }) => {
      try {
        const partnerId = await tenantRouter.getId();
        const response = await sophosClient.delete(`${GLOBAL_API_URL}/partner/v1/admins/${admin_id}/role-assignments/${assignment_id}`, { partnerId });
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );
}
