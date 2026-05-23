import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

export function registerCasesTools(server: McpServer): void {
  server.tool(
    "sophos_list_cases",
    "List all cases/investigations for a tenant.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      status: z.enum(["new", "investigating", "closed"]).optional().describe("Filter by case status"),
      page_size: z.number().optional().default(50).describe("Results per page"),
      page_key: z.string().optional().describe("Pagination key"),
    },
    async ({ tenant_id, status, page_size, page_key }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const params: Record<string, string | number> = { pageSize: page_size };
        if (status) params.status = status;
        if (page_key) params.pageFromKey = page_key;
        const response = await sophosClient.get(
          `${apiHost}/cases/v1/cases`,
          { tenantId: tenant_id, params }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_get_case",
    "Get details for a specific case/investigation.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      case_id: z.string().describe("Case UUID"),
    },
    async ({ tenant_id, case_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(
          `${apiHost}/cases/v1/cases/${case_id}`,
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  server.tool(
    "sophos_create_case",
    "Create a new investigation case.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      name: z.string().describe("Case name"),
      description: z.string().optional().describe("Case description"),
      severity: z.enum(["informational", "low", "medium", "high", "critical"]).optional().describe("Case severity"),
    },
    async ({ tenant_id, name, description, severity }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = { name };
        if (description) body.description = description;
        if (severity) body.severity = severity;
        const response = await sophosClient.post(
          `${apiHost}/cases/v1/cases`,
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
    "sophos_update_case",
    "Update an existing case (status, severity, description).",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      case_id: z.string().describe("Case UUID"),
      name: z.string().optional().describe("Updated case name"),
      description: z.string().optional().describe("Updated description"),
      status: z.enum(["new", "investigating", "closed"]).optional().describe("Updated status"),
      severity: z.enum(["informational", "low", "medium", "high", "critical"]).optional().describe("Updated severity"),
    },
    async ({ tenant_id, case_id, name, description, status, severity }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = {};
        if (name) body.name = name;
        if (description) body.description = description;
        if (status) body.status = status;
        if (severity) body.severity = severity;
        const response = await sophosClient.patch(
          `${apiHost}/cases/v1/cases/${case_id}`,
          body,
          { tenantId: tenant_id }
        );
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
      }
    }
  );

  // 5. Delete Case
  server.tool(
    "sophos_delete_case",
    "Delete an investigation case.",
    { tenant_id: z.string().describe("Tenant UUID"), case_id: z.string().describe("Case UUID to delete") },
    async ({ tenant_id, case_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(`${apiHost}/cases/v1/cases/${case_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 6. Get Case Impacted Entities
  server.tool(
    "sophos_get_case_impacted_entities",
    "Get impacted entities (endpoints, users) for a case.",
    { tenant_id: z.string().describe("Tenant UUID"), case_id: z.string().describe("Case UUID") },
    async ({ tenant_id, case_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/cases/v1/cases/${case_id}/impacted-entities`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 7. Get Case MITRE ATT&CK Summary
  server.tool(
    "sophos_get_case_mitre_summary",
    "Get the MITRE ATT&CK framework summary for a case — tactics and techniques observed.",
    { tenant_id: z.string().describe("Tenant UUID"), case_id: z.string().describe("Case UUID") },
    async ({ tenant_id, case_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/cases/v1/cases/${case_id}/mitre-attack-summary`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 8. List Case Detections
  server.tool(
    "sophos_list_case_detections",
    "List all detections associated with a case.",
    { tenant_id: z.string().describe("Tenant UUID"), case_id: z.string().describe("Case UUID") },
    async ({ tenant_id, case_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/cases/v1/cases/${case_id}/detections`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 9. Get Case Detection
  server.tool(
    "sophos_get_case_detection",
    "Get a specific detection within a case.",
    { tenant_id: z.string().describe("Tenant UUID"), case_id: z.string().describe("Case UUID"), detection_id: z.string().describe("Detection UUID") },
    async ({ tenant_id, case_id, detection_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/cases/v1/cases/${case_id}/detections/${detection_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );
}
