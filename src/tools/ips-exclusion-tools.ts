import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

export function registerIpsExclusionTools(server: McpServer): void {
  // ===== INTRUSION PREVENTION EXCLUSIONS =====

  server.tool(
    "sophos_list_ips_exclusions",
    "List intrusion prevention system (IPS) exclusions for a tenant.",
    { tenant_id: z.string().describe("Tenant UUID"), page_size: z.number().optional().default(50) },
    async ({ tenant_id, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/endpoint/v1/settings/exclusions/intrusion-prevention`, { tenantId: tenant_id, params: { pageSize: page_size } });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  server.tool(
    "sophos_get_ips_exclusion",
    "Get a specific IPS exclusion.",
    { tenant_id: z.string().describe("Tenant UUID"), exclusion_id: z.string().describe("IPS exclusion UUID") },
    async ({ tenant_id, exclusion_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/endpoint/v1/settings/exclusions/intrusion-prevention/${exclusion_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  server.tool(
    "sophos_create_ips_exclusion",
    "Create an IPS exclusion (exclude traffic from intrusion prevention scanning).",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      direction: z.enum(["in", "out", "both"]).describe("Traffic direction"),
      remote_address: z.string().describe("Remote IP address or range (CIDR)"),
      comment: z.string().optional().describe("Reason for exclusion"),
    },
    async ({ tenant_id, direction, remote_address, comment }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = { direction, remoteAddress: remote_address };
        if (comment) body.comment = comment;
        const response = await sophosClient.post(`${apiHost}/endpoint/v1/settings/exclusions/intrusion-prevention`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  server.tool(
    "sophos_update_ips_exclusion",
    "Update an IPS exclusion.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      exclusion_id: z.string().describe("IPS exclusion UUID"),
      direction: z.enum(["in", "out", "both"]).optional().describe("Updated traffic direction"),
      remote_address: z.string().optional().describe("Updated remote IP/CIDR"),
      comment: z.string().optional().describe("Updated comment"),
    },
    async ({ tenant_id, exclusion_id, direction, remote_address, comment }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = {};
        if (direction) body.direction = direction;
        if (remote_address) body.remoteAddress = remote_address;
        if (comment) body.comment = comment;
        const response = await sophosClient.patch(`${apiHost}/endpoint/v1/settings/exclusions/intrusion-prevention/${exclusion_id}`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  server.tool(
    "sophos_delete_ips_exclusion",
    "Delete an IPS exclusion.",
    { tenant_id: z.string().describe("Tenant UUID"), exclusion_id: z.string().describe("IPS exclusion UUID") },
    async ({ tenant_id, exclusion_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(`${apiHost}/endpoint/v1/settings/exclusions/intrusion-prevention/${exclusion_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ===== ISOLATION EXCLUSIONS =====

  server.tool(
    "sophos_list_isolation_exclusions",
    "List isolation exclusions (IPs/ports excluded from endpoint isolation).",
    { tenant_id: z.string().describe("Tenant UUID"), page_size: z.number().optional().default(50) },
    async ({ tenant_id, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/endpoint/v1/settings/exclusions/isolation`, { tenantId: tenant_id, params: { pageSize: page_size } });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  server.tool(
    "sophos_create_isolation_exclusion",
    "Create an isolation exclusion (allow traffic to pass even when endpoint is isolated).",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      direction: z.enum(["in", "out", "both"]).describe("Traffic direction"),
      remote_address: z.string().describe("Remote IP address or CIDR range to exclude"),
      remote_port: z.number().optional().describe("Remote port to exclude"),
      comment: z.string().optional().describe("Reason for exclusion"),
    },
    async ({ tenant_id, direction, remote_address, remote_port, comment }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = { direction, remoteAddress: remote_address };
        if (remote_port) body.remotePort = remote_port;
        if (comment) body.comment = comment;
        const response = await sophosClient.post(`${apiHost}/endpoint/v1/settings/exclusions/isolation`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  server.tool(
    "sophos_delete_isolation_exclusion",
    "Delete an isolation exclusion.",
    { tenant_id: z.string().describe("Tenant UUID"), exclusion_id: z.string().describe("Isolation exclusion UUID") },
    async ({ tenant_id, exclusion_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(`${apiHost}/endpoint/v1/settings/exclusions/isolation/${exclusion_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── 9. Get Isolation Exclusion ─────────────────────────────────────
  server.tool(
    "sophos_get_isolation_exclusion",
    "Get details for a specific isolation exclusion.",
    { tenant_id: z.string().describe("Tenant UUID"), exclusion_id: z.string().describe("Isolation exclusion UUID") },
    async ({ tenant_id, exclusion_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/endpoint/v1/settings/exclusions/isolation/${exclusion_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── 10. Update Isolation Exclusion ─────────────────────────────────
  server.tool(
    "sophos_update_isolation_exclusion",
    "Update an isolation exclusion.",
    { tenant_id: z.string().describe("Tenant UUID"), exclusion_id: z.string().describe("Isolation exclusion UUID"), comment: z.string().optional().describe("Updated comment") },
    async ({ tenant_id, exclusion_id, comment }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = {};
        if (comment) body.comment = comment;
        const response = await sophosClient.patch(`${apiHost}/endpoint/v1/settings/exclusions/isolation/${exclusion_id}`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );
}
