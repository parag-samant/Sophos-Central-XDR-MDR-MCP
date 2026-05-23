import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

const POLICY_TYPE_ENUM = z.enum([
  "threat-protection",
  "web-control",
  "application-control",
  "peripheral-control",
  "data-collection-and-investigation",
]);

export function registerPolicyTools(server: McpServer): void {
  // ── 1. List Policies ───────────────────────────────────────────────
  server.tool(
    "sophos_list_policies",
    "List endpoint policies in a tenant. Optionally filter by policy type (threat-protection, web-control, application-control, peripheral-control, data-collection-and-investigation).",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      policy_type: POLICY_TYPE_ENUM.optional().describe(
        "Filter by policy type"
      ),
      page_size: z
        .number()
        .optional()
        .default(50)
        .describe("Number of results per page (default 50)"),
    },
    async ({ tenant_id, policy_type, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const params: Record<string, string | number | undefined> = {
          policyType: policy_type,
          pageSize: page_size,
        };

        const response = await sophosClient.get(
          `${apiHost}/endpoint/v1/policies`,
          { tenantId: tenant_id, params }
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
            { type: "text" as const, text: `Error listing policies: ${message}` },
          ],
          isError: true,
        };
      }
    }
  );

  // ── 2. Get Policy ──────────────────────────────────────────────────
  server.tool(
    "sophos_get_policy",
    "Get detailed information about a specific endpoint policy, including its settings, priority, and which endpoints it applies to.",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      policy_id: z.string().describe("Policy ID to retrieve"),
    },
    async ({ tenant_id, policy_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/endpoint/v1/policies/${policy_id}`,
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
            { type: "text" as const, text: `Error getting policy: ${message}` },
          ],
          isError: true,
        };
      }
    }
  );

  // ── 3. Create Policy ──────────────────────────────────────────────
  server.tool(
    "sophos_create_policy",
    "Create a new endpoint policy. Specify the policy type, name, and optionally priority, enabled state, and settings as a JSON string.",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      name: z.string().describe("Name for the new policy"),
      type: POLICY_TYPE_ENUM.describe("Policy type"),
      priority: z
        .number()
        .optional()
        .describe("Policy priority (lower number = higher priority)"),
      enabled: z
        .boolean()
        .optional()
        .default(true)
        .describe("Whether the policy is enabled (default true)"),
      settings: z
        .string()
        .optional()
        .describe(
          "Policy settings as a JSON string. Structure depends on policy type. Use sophos_get_policy on an existing policy to see the expected format."
        ),
    },
    async ({ tenant_id, name, type, priority, enabled, settings }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);

        const body: Record<string, unknown> = {
          name,
          type,
          enabled,
        };
        if (priority !== undefined) body.priority = priority;

        if (settings) {
          try {
            body.settings = JSON.parse(settings);
          } catch {
            return {
              content: [
                {
                  type: "text" as const,
                  text: "Error: 'settings' parameter must be a valid JSON string.",
                },
              ],
              isError: true,
            };
          }
        }

        const response = await sophosClient.post(
          `${apiHost}/endpoint/v1/policies`,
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
            { type: "text" as const, text: `Error creating policy: ${message}` },
          ],
          isError: true,
        };
      }
    }
  );

  // ── 4. Update Policy ──────────────────────────────────────────────
  server.tool(
    "sophos_update_policy",
    "Update an existing endpoint policy. You can modify its name, enabled state, priority, and/or settings.",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      policy_id: z.string().describe("Policy ID to update"),
      name: z.string().optional().describe("New name for the policy"),
      enabled: z.boolean().optional().describe("Enable or disable the policy"),
      priority: z
        .number()
        .optional()
        .describe("New priority (lower number = higher priority)"),
      settings: z
        .string()
        .optional()
        .describe(
          "Updated policy settings as a JSON string. Structure depends on policy type."
        ),
    },
    async ({ tenant_id, policy_id, name, enabled, priority, settings }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);

        const body: Record<string, unknown> = {};
        if (name !== undefined) body.name = name;
        if (enabled !== undefined) body.enabled = enabled;
        if (priority !== undefined) body.priority = priority;

        if (settings) {
          try {
            body.settings = JSON.parse(settings);
          } catch {
            return {
              content: [
                {
                  type: "text" as const,
                  text: "Error: 'settings' parameter must be a valid JSON string.",
                },
              ],
              isError: true,
            };
          }
        }

        const response = await sophosClient.patch(
          `${apiHost}/endpoint/v1/policies/${policy_id}`,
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
            { type: "text" as const, text: `Error updating policy: ${message}` },
          ],
          isError: true,
        };
      }
    }
  );

  // ── 5. Delete Policy ──────────────────────────────────────────────
  server.tool(
    "sophos_delete_policy",
    "Delete an endpoint policy from a tenant. Endpoints previously governed by this policy will fall back to the base policy. Use with caution.",
    {
      tenant_id: z.string().describe("Target tenant ID"),
      policy_id: z.string().describe("Policy ID to delete"),
    },
    async ({ tenant_id, policy_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(
          `${apiHost}/endpoint/v1/policies/${policy_id}`,
          { tenantId: tenant_id }
        );

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(
                { success: true, status: response.status, data: response.data },
                null,
                2
              ),
            },
          ],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [
            { type: "text" as const, text: `Error deleting policy: ${message}` },
          ],
          isError: true,
        };
      }
    }
  );

  // ── 6. Clone Policy ───────────────────────────────────────────────
  server.tool(
    "sophos_clone_policy",
    "Clone an existing endpoint policy. Creates a copy with a new name.",
    { tenant_id: z.string().describe("Tenant UUID"), policy_id: z.string().describe("Policy UUID to clone"), name: z.string().optional().describe("Name for the cloned policy") },
    async ({ tenant_id, policy_id, name }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = {};
        if (name) body.name = name;
        const response = await sophosClient.post(`${apiHost}/endpoint/v1/policies/${policy_id}/clone`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );
}
