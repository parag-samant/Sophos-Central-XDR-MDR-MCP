#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { getConfig } from "./config.js";

// Import tool registrars
import { registerAuthTools } from "./tools/auth-tools.js";
import { registerPartnerTools } from "./tools/partner-tools.js";
import { registerEndpointTools } from "./tools/endpoint-tools.js";
import { registerGroupTools } from "./tools/group-tools.js";
import { registerPolicyTools } from "./tools/policy-tools.js";
import { registerAlertTools } from "./tools/alert-tools.js";
import { registerSiemTools } from "./tools/siem-tools.js";
import { registerXdrTools } from "./tools/xdr-tools.js";
import { registerLiveDiscoverTools } from "./tools/live-discover-tools.js";
import { registerFirewallTools } from "./tools/firewall-tools.js";
import { registerEmailTools } from "./tools/email-tools.js";
import { registerDirectoryTools } from "./tools/directory-tools.js";
import { registerSettingsTools } from "./tools/settings-tools.js";
import { registerSoftwareTools } from "./tools/software-tools.js";
// Phase A: New API domains
import { registerAllowedBlockedTools } from "./tools/allowed-blocked-tools.js";
import { registerDnsProtectionTools } from "./tools/dns-protection-tools.js";
import { registerDetectionsTools } from "./tools/detections-tools.js";
import { registerAccountHealthTools } from "./tools/account-health-tools.js";
import { registerCasesTools } from "./tools/cases-tools.js";
import { registerExploitMitigationTools } from "./tools/exploit-mitigation-tools.js";
import { registerIpsExclusionTools } from "./tools/ips-exclusion-tools.js";
import { registerOrganizationTools } from "./tools/organization-tools.js";
import { registerTenantAdminTools } from "./tools/tenant-admin-tools.js";

async function main() {
  // Validate configuration (will exit if env vars are missing)
  getConfig();

  // Create MCP server
  const server = new McpServer({
    name: "sophos-mcp",
    version: "1.0.0",
  });

  // Register all tools
  console.error("[sophos-mcp] Registering tools...");

  // === Core & Identity ===
  registerAuthTools(server);              // 2 tools: authenticate, whoami

  // === Partner & Organization ===
  registerPartnerTools(server);           // 17 tools: tenants, admins, roles, billing, permission sets
  registerOrganizationTools(server);      // 2 tools: org tenants (for org-type accounts)

  // === Endpoint Management ===
  registerEndpointTools(server);          // 14 tools: endpoints, isolation, tamper, scans, peripherals
  registerGroupTools(server);             // 8 tools: endpoint groups CRUD + members
  registerPolicyTools(server);            // 6 tools: policies CRUD + clone

  // === Alerts & Detections ===
  registerAlertTools(server);             // 4 tools: alerts, actions
  registerDetectionsTools(server);        // 6 tools: detection queries + counts

  // === SIEM & XDR ===
  registerSiemTools(server);              // 2 tools: SIEM events/alerts
  registerXdrTools(server);               // 7 tools: XDR queries, categories, runs
  registerLiveDiscoverTools(server);      // 9 tools: Live Discover queries + saved queries + categories

  // === Security Settings ===
  registerSettingsTools(server);          // 14 tools: tamper, exclusions, web control, tags
  registerAllowedBlockedTools(server);    // 9 tools: allowed/blocked items
  registerExploitMitigationTools(server); // 4 tools: exploit mitigation
  registerIpsExclusionTools(server);      // 10 tools: IPS + isolation exclusions

  // === Infrastructure ===
  registerFirewallTools(server);          // 14 tools: firewall CRUD, groups, firmware, sync
  registerDnsProtectionTools(server);     // 15 tools: DNS protection

  // === Email & Directory ===
  registerEmailTools(server);             // 15 tools: quarantine, mailboxes, clawback, preview
  registerDirectoryTools(server);         // 12 tools: directory users/groups full CRUD

  // === Admin & Governance ===
  registerTenantAdminTools(server);       // 12 tools: tenant admins, roles, assignments, permissions
  registerAccountHealthTools(server);     // 3 tools: account health check
  registerCasesTools(server);             // 9 tools: investigations/cases, detections, MITRE

  // === Software ===
  registerSoftwareTools(server);          // 2 tools: downloads, packages

  console.error("[sophos-mcp] All tools registered (196 tools across 23 domains)");

  // Connect to stdio transport
  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error("[sophos-mcp] Server running on stdio");
}

main().catch((error) => {
  console.error("[sophos-mcp] Fatal error:", error);
  process.exit(1);
});
