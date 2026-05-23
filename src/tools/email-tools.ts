import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sophosClient } from "../client/sophos-client.js";
import { tenantRouter } from "../client/tenant-router.js";

export function registerEmailTools(server: McpServer): void {
  // 1. List Quarantine Messages
  server.tool(
    "sophos_list_quarantine_messages",
    "List email messages in quarantine for a tenant.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      from_date: z.string().optional().describe("Start date (ISO 8601)"),
      to_date: z.string().optional().describe("End date (ISO 8601)"),
      direction: z.enum(["inbound", "outbound"]).optional().describe("Message direction filter"),
      page_size: z.number().optional().default(50).describe("Results per page"),
    },
    async ({ tenant_id, from_date, to_date, direction, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const params: Record<string, string | number> = { pageSize: page_size };
        if (from_date) params.from = from_date;
        if (to_date) params.to = to_date;
        if (direction) params.direction = direction;

        const response = await sophosClient.get(
          `${apiHost}/email/v1/quarantine/messages`,
          { tenantId: tenant_id, params }
        );
        return {
          content: [{ type: "text", text: JSON.stringify(response.data, null, 2) }],
        };
      } catch (error) {
        return {
          content: [{ type: "text", text: `Error listing quarantine messages: ${error instanceof Error ? error.message : String(error)}` }],
          isError: true,
        };
      }
    }
  );

  // 2. Release Quarantine Message
  server.tool(
    "sophos_release_quarantine_message",
    "Release a quarantined email message. Optionally add the sender to the allow list.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      message_id: z.string().describe("Quarantined message ID"),
      add_to_allowlist: z.boolean().optional().default(false).describe("Add sender to allow list"),
    },
    async ({ tenant_id, message_id, add_to_allowlist }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.post(
          `${apiHost}/email/v1/quarantine/messages/${message_id}/actions/release`,
          { addSenderToAllowList: add_to_allowlist },
          { tenantId: tenant_id }
        );
        return {
          content: [{ type: "text", text: JSON.stringify(response.data, null, 2) }],
        };
      } catch (error) {
        return {
          content: [{ type: "text", text: `Error releasing message: ${error instanceof Error ? error.message : String(error)}` }],
          isError: true,
        };
      }
    }
  );

  // 3. Delete Quarantine Message
  server.tool(
    "sophos_delete_quarantine_message",
    "Delete a quarantined email message. Optionally add the sender to the block list.",
    {
      tenant_id: z.string().describe("Tenant UUID"),
      message_id: z.string().describe("Quarantined message ID"),
      add_to_blocklist: z.boolean().optional().default(false).describe("Add sender to block list"),
    },
    async ({ tenant_id, message_id, add_to_blocklist }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.post(
          `${apiHost}/email/v1/quarantine/messages/${message_id}/actions/delete`,
          { addSenderToBlockList: add_to_blocklist },
          { tenantId: tenant_id }
        );
        return {
          content: [{ type: "text", text: JSON.stringify(response.data, null, 2) }],
        };
      } catch (error) {
        return {
          content: [{ type: "text", text: `Error deleting message: ${error instanceof Error ? error.message : String(error)}` }],
          isError: true,
        };
      }
    }
  );

  // 4. Search Quarantine Messages
  server.tool(
    "sophos_search_quarantine",
    "Search quarantine messages with complex filters.",
    { tenant_id: z.string().describe("Tenant UUID"), search: z.string().describe("Search query string"), from_date: z.string().optional(), to_date: z.string().optional(), page_size: z.number().optional().default(50) },
    async ({ tenant_id, search, from_date, to_date, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = { search, pageSize: page_size };
        if (from_date) body.from = from_date;
        if (to_date) body.to = to_date;
        const response = await sophosClient.post(`${apiHost}/email/v1/quarantine/messages/search`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 5. List Mailboxes
  server.tool(
    "sophos_list_mailboxes",
    "List email mailboxes in a tenant.",
    { tenant_id: z.string().describe("Tenant UUID"), search: z.string().optional(), page_size: z.number().optional().default(50) },
    async ({ tenant_id, search, page_size }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const params: Record<string, string | number> = { pageSize: page_size };
        if (search) params.search = search;
        const response = await sophosClient.get(`${apiHost}/email/v1/mailboxes`, { tenantId: tenant_id, params });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 6. Get Mailbox
  server.tool(
    "sophos_get_mailbox",
    "Get details for a specific mailbox.",
    { tenant_id: z.string().describe("Tenant UUID"), mailbox_id: z.string().describe("Mailbox UUID") },
    async ({ tenant_id, mailbox_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/email/v1/mailboxes/${mailbox_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 7. Create Mailbox
  server.tool(
    "sophos_create_mailbox",
    "Add a mailbox to email protection.",
    { tenant_id: z.string().describe("Tenant UUID"), email: z.string().describe("Email address"), type: z.enum(["user", "team", "shared"]).optional().describe("Mailbox type") },
    async ({ tenant_id, email, type }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = { email };
        if (type) body.type = type;
        const response = await sophosClient.post(`${apiHost}/email/v1/mailboxes`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 8. Delete Mailbox
  server.tool(
    "sophos_delete_mailbox",
    "Remove a mailbox from email protection.",
    { tenant_id: z.string().describe("Tenant UUID"), mailbox_id: z.string().describe("Mailbox UUID") },
    async ({ tenant_id, mailbox_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.delete(`${apiHost}/email/v1/mailboxes/${mailbox_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify({ success: true, status: response.status }, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 9. Initiate Email Clawback
  server.tool(
    "sophos_clawback_email",
    "Initiate post-delivery clawback/remediation for a delivered email.",
    { tenant_id: z.string().describe("Tenant UUID"), message_id: z.string().describe("Message ID to claw back") },
    async ({ tenant_id, message_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.post(`${apiHost}/email/v1/messages/${message_id}/clawback`, {}, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 10. Get Clawback Status
  server.tool(
    "sophos_get_clawback_status",
    "Get the status of an email clawback operation.",
    { tenant_id: z.string().describe("Tenant UUID"), message_id: z.string().describe("Message ID") },
    async ({ tenant_id, message_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/email/v1/messages/${message_id}/status`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 11. Get Specific Quarantine Message
  server.tool(
    "sophos_get_quarantine_message",
    "Get details for a specific quarantined message.",
    { tenant_id: z.string().describe("Tenant UUID"), message_id: z.string().describe("Quarantine message UUID") },
    async ({ tenant_id, message_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/email/v1/quarantine/messages/${message_id}`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 12. Preview Quarantine Message
  server.tool(
    "sophos_preview_quarantine_message",
    "Preview the content of a quarantined message.",
    { tenant_id: z.string().describe("Tenant UUID"), message_id: z.string().describe("Quarantine message UUID") },
    async ({ tenant_id, message_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/email/v1/quarantine/messages/${message_id}/preview`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 13. Get Quarantine Message URLs
  server.tool(
    "sophos_get_quarantine_message_urls",
    "Get URLs found in a quarantined message.",
    { tenant_id: z.string().describe("Tenant UUID"), message_id: z.string().describe("Quarantine message UUID") },
    async ({ tenant_id, message_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/email/v1/quarantine/messages/${message_id}/urls`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 14. List Quarantine Message Attachments
  server.tool(
    "sophos_list_quarantine_attachments",
    "List attachments of a quarantined message.",
    { tenant_id: z.string().describe("Tenant UUID"), message_id: z.string().describe("Quarantine message UUID") },
    async ({ tenant_id, message_id }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const response = await sophosClient.get(`${apiHost}/email/v1/quarantine/messages/${message_id}/attachments`, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );

  // 15. Update Mailbox
  server.tool(
    "sophos_update_mailbox",
    "Update a mailbox in email protection.",
    { tenant_id: z.string().describe("Tenant UUID"), mailbox_id: z.string().describe("Mailbox UUID"), type: z.enum(["user", "team", "shared"]).optional() },
    async ({ tenant_id, mailbox_id, type }) => {
      try {
        const apiHost = await tenantRouter.getApiHost(tenant_id);
        const body: Record<string, unknown> = {};
        if (type) body.type = type;
        const response = await sophosClient.patch(`${apiHost}/email/v1/mailboxes/${mailbox_id}`, body, { tenantId: tenant_id });
        return { content: [{ type: "text" as const, text: JSON.stringify(response.data, null, 2) }] };
      } catch (error) { return { content: [{ type: "text" as const, text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true }; }
    }
  );
}
