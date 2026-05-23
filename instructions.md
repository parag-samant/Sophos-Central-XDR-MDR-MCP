This server provides full access to the Sophos Central API for MSSP management of XDR and MDR tenants. It exposes 171 tools across 23 API domains.

## Authentication Flow
1. Authentication is automatic — the server manages OAuth2 tokens internally.
2. On first use, call `sophos_whoami` to verify your identity and API access.
3. Call `sophos_list_tenants` to discover all managed MSSP tenants and their IDs.

## Multi-Tenant Pattern
- Most tools require a `tenant_id` parameter. Always specify the target tenant.
- Use `sophos_list_tenants` first to get tenant IDs. Search by tenant name if needed.
- The server automatically routes requests to the correct regional API host (US, EU, CA, AU, JP, BR).
- For organization-type accounts (not partner), use `sophos_org_list_tenants` instead.

## API Domains Available

### Core
- **Auth**: `sophos_authenticate`, `sophos_whoami`
- **Partner**: Tenant CRUD, admin management, roles, billing, permission sets (15 tools)
- **Organization**: Tenant listing for org-type accounts (2 tools)

### Endpoint Protection
- **Endpoints**: List, get, isolate, scan, tamper protection, update checks (10 tools)
- **Groups**: Full CRUD + member management (8 tools)
- **Policies**: Full CRUD (5 tools)

### Security Settings
- **Tamper & Exclusions**: Global tamper protection, scanning exclusion CRUD (14 tools)
- **Allowed/Blocked Items**: SHA256 hash, certificate, and path allow/block lists (9 tools)
- **Exploit Mitigation**: Application-level exploit protection settings (4 tools)
- **IPS & Isolation Exclusions**: Network-level IPS and isolation exclusion management (8 tools)

### Threat Detection & Response
- **Alerts**: List, get, acknowledge, search (4 tools)
- **Detections**: Query-based detection search with grouping and counts (6 tools)
- **SIEM**: Event and alert feeds (2 tools)
- **XDR Data Lake**: SQL queries against the data lake + saved queries/categories (6 tools)
- **Live Discover**: Real-time endpoint queries + saved queries/categories (9 tools)
- **Cases**: Investigation case management (4 tools)

### Infrastructure
- **Firewalls**: Full CRUD, groups, firmware upgrade management (12 tools)
- **DNS Protection**: Locations, policies, custom domain lists (15 tools)

### Email & Directory
- **Email**: Quarantine management, mailbox CRUD, email clawback (10 tools)
- **Directory**: User and user group full CRUD (11 tools)

### Admin & Governance
- **Tenant Admins**: Admin CRUD, role assignments, custom role management (10 tools)
- **Account Health**: Health check reports, snooze findings, historical scores (3 tools)

### Software
- **Downloads & Packages**: Installer links and software packages (2 tools)

## Common Workflows

### Health Check Across All Tenants
`sophos_list_tenants` → iterate tenants → `sophos_get_account_health` for each

### Incident Response
`sophos_list_alerts` (severity: high) → `sophos_get_alert` → `sophos_isolate_endpoint` → `sophos_run_xdr_query` → `sophos_create_case`

### Threat Hunting
`sophos_run_xdr_query` with SQL → `sophos_get_xdr_query_status` (poll) → `sophos_get_xdr_query_results`

### Live Forensics
`sophos_run_live_query` with SQL + endpoint_ids → `sophos_get_live_query_status` → `sophos_get_live_query_results`

### Detection Analysis
`sophos_start_detections_query` → `sophos_get_detections_query_status` → `sophos_get_detections_query_results`
Or use `sophos_get_detection_counts` for a quick summary.

### Allow/Block Item Management
`sophos_list_allowed_items` / `sophos_list_blocked_items` → `sophos_create_allowed_item` / `sophos_create_blocked_item`

### Exclusion Management
Scanning: `sophos_list_exclusions` → `sophos_create_exclusion`
IPS: `sophos_list_ips_exclusions` → `sophos_create_ips_exclusion`
Isolation: `sophos_list_isolation_exclusions` → `sophos_create_isolation_exclusion`

### Firewall Firmware Management
`sophos_list_firewalls` → `sophos_check_firmware_upgrades` → `sophos_apply_firmware_upgrade`

### DNS Protection Setup
`sophos_dns_list_policies` → `sophos_dns_create_location` with policy assignment

### Email Quarantine Management
`sophos_list_quarantine_messages` / `sophos_search_quarantine` → `sophos_release_quarantine_message` or `sophos_clawback_email`

### Policy & Group Organization
`sophos_list_policies` → `sophos_list_endpoint_groups` → `sophos_list_group_endpoints`

### Admin & Role Management
Partner: `sophos_list_admins` → `sophos_list_roles` → `sophos_create_admin`
Tenant: `sophos_list_tenant_admins` → `sophos_list_tenant_roles` → `sophos_create_tenant_admin`

### Billing Reports
`sophos_get_billing_usage` with year and month

## Important Notes
- XDR and Live Discover queries are asynchronous: submit → poll status → get results.
- Live Discover only reaches currently online/connected endpoints.
- Detection queries also follow the async pattern.
- Alerts can only have actions taken if `allowedActions` includes that action.
- Token is automatically refreshed; you never need to call `sophos_authenticate` manually.
- Use `sophos_list_saved_live_queries` and `sophos_list_xdr_queries` to see pre-built query templates.
- Scanning/IPS/isolation exclusions affect all endpoints globally. Use carefully.
- Firewall firmware upgrades require explicit approval and may cause brief connectivity interruption.
- DNS Protection uses v2 API endpoints; all other domains use v1.
