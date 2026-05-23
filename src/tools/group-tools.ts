import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

export function registerGroupTools(server: McpServer): void {
  // ── 1. List Endpoint Groups ────────────────────────────────────────
  server.tool(
    "sophos_list_endpoint_groups",
    "List all endpoint groups in a tenant. Groups are used to organize endpoints for policy assignment and management.",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      page_size: z
        .number()
        .optional()
        .default(50)
        .describe("Number of results per page (default 50)"),
    },
    async ({ tenant_id, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/endpoint/v1/endpoint-groups`,
          { tenantId: tenant_id, params: { pageSize: page_size } }
        );

        return {
          content: [
            { type: "text" as const, text: JSON.stringify(response.data, null, 2) },
          ],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [
            { type: "text" as const, text: `Error listing endpoint groups: ${message}` },
          ],
          isError: true,
        };
      }
    }
  );

  // ── 2. Get Endpoint Group ──────────────────────────────────────────
  server.tool(
    "sophos_get_endpoint_group",
    "Get details of a specific endpoint group, including its name, description, type, and endpoint count.",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      group_id: z.string().describe("Endpoint group ID to retrieve"),
    },
    async ({ tenant_id, group_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/endpoint/v1/endpoint-groups/${group_id}`,
          { tenantId: tenant_id }
        );

        return {
          content: [
            { type: "text" as const, text: JSON.stringify(response.data, null, 2) },
          ],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [
            { type: "text" as const, text: `Error getting endpoint group: ${message}` },
          ],
          isError: true,
        };
      }
    }
  );

  // ── 3. Create Endpoint Group ───────────────────────────────────────
  server.tool(
    "sophos_create_endpoint_group",
    "Create a new endpoint group in a tenant. Groups organize endpoints by type (computer or server) and can be used for targeted policy assignment.",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      name: z.string().describe("Name for the new endpoint group"),
      description: z
        .string()
        .optional()
        .describe("Description of the endpoint group"),
      type: z
        .enum(["computer", "server"])
        .describe("Type of endpoints this group will contain"),
    },
    async ({ tenant_id, name, description, type }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: { name: string; description?: string; type: string } = {
          name,
          type,
        };
        if (description) body.description = description;

        const response = await sophosClient.post(
          `${apiHost}/endpoint/v1/endpoint-groups`,
          body,
          { tenantId: tenant_id }
        );

        return {
          content: [
            { type: "text" as const, text: JSON.stringify(response.data, null, 2) },
          ],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [
            { type: "text" as const, text: `Error creating endpoint group: ${message}` },
          ],
          isError: true,
        };
      }
    }
  );

  // ── 4. Update Endpoint Group ───────────────────────────────────────
  server.tool(
    "sophos_update_endpoint_group",
    "Update the name and/or description of an existing endpoint group.",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      group_id: z.string().describe("Endpoint group ID to update"),
      name: z.string().optional().describe("New name for the group"),
      description: z
        .string()
        .optional()
        .describe("New description for the group"),
    },
    async ({ tenant_id, group_id, name, description }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: { name?: string; description?: string } = {};
        if (name !== undefined) body.name = name;
        if (description !== undefined) body.description = description;

        const response = await sophosClient.patch(
          `${apiHost}/endpoint/v1/endpoint-groups/${group_id}`,
          body,
          { tenantId: tenant_id }
        );

        return {
          content: [
            { type: "text" as const, text: JSON.stringify(response.data, null, 2) },
          ],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [
            { type: "text" as const, text: `Error updating endpoint group: ${message}` },
          ],
          isError: true,
        };
      }
    }
  );

  // ── 5. Add Endpoint to Group ───────────────────────────────────────
  server.tool(
    "sophos_add_endpoint_to_group",
    "Add an endpoint to an endpoint group. The endpoint will inherit any policies assigned to the group.",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      group_id: z.string().describe("Endpoint group ID to add the endpoint to"),
      endpoint_id: z.string().describe("Endpoint ID to add to the group"),
    },
    async ({ tenant_id, group_id, endpoint_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.post(
          `${apiHost}/endpoint/v1/endpoint-groups/${group_id}/endpoints`,
          { ids: [endpoint_id] },
          { tenantId: tenant_id }
        );

        return {
          content: [
            { type: "text" as const, text: JSON.stringify(response.data, null, 2) },
          ],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [
            {
              type: "text" as const,
              text: `Error adding endpoint to group: ${message}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // ── 6. Delete Endpoint Group ───────────────────────────────────────
  server.tool(
    "sophos_delete_endpoint_group",
    "Delete an endpoint group. Endpoints in the group will not be deleted.",
    { tenant_id: z.string().describe("Tenant UUID"), group_id: z.string().describe("Group UUID to delete") },
    async ({ tenant_id, group_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(`${apiHost}/endpoint/v1/endpoint-groups/${group_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── 7. List Endpoints in Group ─────────────────────────────────────
  server.tool(
    "sophos_list_group_endpoints",
    "List all endpoints that are members of a specific endpoint group.",
    { tenant_id: z.string().describe("Tenant UUID"), group_id: z.string().describe("Group UUID"), page_size: z.number().optional().default(50) },
    async ({ tenant_id, group_id, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/endpoint/v1/endpoint-groups/${group_id}/endpoints`, { tenantId: tenant_id, params: { pageSize: page_size } });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // ── 8. Remove Endpoint from Group ──────────────────────────────────
  server.tool(
    "sophos_remove_endpoint_from_group",
    "Remove an endpoint from an endpoint group.",
    { tenant_id: z.string().describe("Tenant UUID"), group_id: z.string().describe("Group UUID"), endpoint_id: z.string().describe("Endpoint UUID to remove") },
    async ({ tenant_id, group_id, endpoint_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(`${apiHost}/endpoint/v1/endpoint-groups/${group_id}/endpoints/${endpoint_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );
}
