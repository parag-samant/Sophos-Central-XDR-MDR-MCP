import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

export function registerDnsProtectionTools(server: McpServer): void {
  // ===== LOCATIONS =====

  server.tool(
    "sophos_dns_list_locations",
    "List all DNS Protection locations for a tenant.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      page_size: z.number().optional().default(50).describe("Results per page"),
    },
    async ({ tenant_id, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/dns-protection/v2/locations`,
          { tenantId: tenant_id, params: { pageSize: page_size } }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_dns_get_location",
    "Get details for a specific DNS Protection location.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      location_id: z.string().describe("Location UUID"),
    },
    async ({ tenant_id, location_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/dns-protection/v2/locations/${location_id}`,
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_dns_create_location",
    "Create a new DNS Protection location.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      name: z.string().describe("Location name"),
      ip_addresses: z.string().describe("Comma-separated public IP addresses for this location"),
      policy_id: z.string().optional().describe("DNS policy UUID to assign"),
    },
    async ({ tenant_id, name, ip_addresses, policy_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = {
          name,
          ipAddresses: ip_addresses.split(",").map(ip => ip.trim()),
        };
        if (policy_id) body.policyId = policy_id;
        const response = await sophosClient.post(
          `${apiHost}/dns-protection/v2/locations`,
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
    "sophos_dns_update_location",
    "Update a DNS Protection location.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      location_id: z.string().describe("Location UUID"),
      name: z.string().optional().describe("Updated name"),
      ip_addresses: z.string().optional().describe("Updated comma-separated IP addresses"),
      policy_id: z.string().optional().describe("Updated policy UUID"),
    },
    async ({ tenant_id, location_id, name, ip_addresses, policy_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = {};
        if (name) body.name = name;
        if (ip_addresses) body.ipAddresses = ip_addresses.split(",").map(ip => ip.trim());
        if (policy_id) body.policyId = policy_id;
        const response = await sophosClient.patch(
          `${apiHost}/dns-protection/v2/locations/${location_id}`,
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
    "sophos_dns_delete_location",
    "Delete a DNS Protection location.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      location_id: z.string().describe("Location UUID to delete"),
    },
    async ({ tenant_id, location_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(
          `${apiHost}/dns-protection/v2/locations/${location_id}`,
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ===== DNS POLICIES =====

  server.tool(
    "sophos_dns_list_policies",
    "List all DNS Protection policies for a tenant.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      page_size: z.number().optional().default(50).describe("Results per page"),
    },
    async ({ tenant_id, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/dns-protection/v2/policies`,
          { tenantId: tenant_id, params: { pageSize: page_size } }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_dns_get_policy",
    "Get details for a specific DNS Protection policy.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      policy_id: z.string().describe("DNS policy UUID"),
    },
    async ({ tenant_id, policy_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/dns-protection/v2/policies/${policy_id}`,
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_dns_create_policy",
    "Create a new DNS Protection policy.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      name: z.string().describe("Policy name"),
      settings: z.string().optional().describe("JSON string of policy settings (category blocks, etc.)"),
    },
    async ({ tenant_id, name, settings }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = { name };
        if (settings) {
          try { body.settings = JSON.parse(settings); } catch { return { content: [{ type: "text" as const, text: "Error: Invalid JSON in settings parameter" }], isError: true }; }
        }
        const response = await sophosClient.post(
          `${apiHost}/dns-protection/v2/policies`,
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
    "sophos_dns_update_policy",
    "Update a DNS Protection policy.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      policy_id: z.string().describe("DNS policy UUID"),
      name: z.string().optional().describe("Updated name"),
      settings: z.string().optional().describe("Updated JSON settings"),
    },
    async ({ tenant_id, policy_id, name, settings }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = {};
        if (name) body.name = name;
        if (settings) {
          try { body.settings = JSON.parse(settings); } catch { return { content: [{ type: "text" as const, text: "Error: Invalid JSON in settings parameter" }], isError: true }; }
        }
        const response = await sophosClient.patch(
          `${apiHost}/dns-protection/v2/policies/${policy_id}`,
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
    "sophos_dns_delete_policy",
    "Delete a DNS Protection policy.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      policy_id: z.string().describe("DNS policy UUID to delete"),
    },
    async ({ tenant_id, policy_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(
          `${apiHost}/dns-protection/v2/policies/${policy_id}`,
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // ===== CUSTOM DOMAINS =====

  server.tool(
    "sophos_dns_list_custom_domains",
    "List custom domain lists for DNS Protection.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      page_size: z.number().optional().default(50).describe("Results per page"),
    },
    async ({ tenant_id, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/dns-protection/v2/custom-domains`,
          { tenantId: tenant_id, params: { pageSize: page_size } }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_dns_get_custom_domain",
    "Get a specific custom domain list.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      custom_domain_id: z.string().describe("Custom domain list UUID"),
    },
    async ({ tenant_id, custom_domain_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/dns-protection/v2/custom-domains/${custom_domain_id}`,
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_dns_create_custom_domain",
    "Create a custom domain list for DNS Protection allow/block.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      name: z.string().describe("List name"),
      type: z.enum(["allow", "block"]).describe("Whether this is an allow or block list"),
      domains: z.string().describe("Comma-separated list of domains"),
    },
    async ({ tenant_id, name, type, domains }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.post(
          `${apiHost}/dns-protection/v2/custom-domains`,
          { name, type, domains: domains.split(",").map(d => d.trim()) },
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_dns_update_custom_domain",
    "Update a custom domain list.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      custom_domain_id: z.string().describe("Custom domain list UUID"),
      name: z.string().optional().describe("Updated name"),
      domains: z.string().optional().describe("Updated comma-separated domains"),
    },
    async ({ tenant_id, custom_domain_id, name, domains }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = {};
        if (name) body.name = name;
        if (domains) body.domains = domains.split(",").map(d => d.trim());
        const response = await sophosClient.patch(
          `${apiHost}/dns-protection/v2/custom-domains/${custom_domain_id}`,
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
    "sophos_dns_delete_custom_domain",
    "Delete a custom domain list.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      custom_domain_id: z.string().describe("Custom domain list UUID to delete"),
    },
    async ({ tenant_id, custom_domain_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(
          `${apiHost}/dns-protection/v2/custom-domains/${custom_domain_id}`,
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );
}
