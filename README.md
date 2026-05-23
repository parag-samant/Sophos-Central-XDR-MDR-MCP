# Sophos Central MCP Server

An MCP (Model Context Protocol) server for managing Sophos Central XDR and MDR MSSP tenants using Partner Super Admin API credentials.

## Features

- **171 tools** across **23 API domains** — full Sophos Central API coverage
- **Multi-tenant management** — manage all MSSP customer tenants from a single server
- **Automatic authentication** — OAuth2 token management with auto-refresh
- **Regional routing** — automatically routes requests to the correct data region (US, EU, CA, AU, JP, BR)
- **Rate limiting** — respects Sophos API rate limits with exponential backoff
- **Error resilience** — automatic retries for transient errors

## API Domains

| Domain | Tools | Description |
|:---|:---|:---|
| Authentication | 2 | OAuth2 auth, WhoAmI identity discovery |
| Partner Management | 15 | Tenants, admins, roles, billing, permission sets |
| Organization | 2 | Tenant listing for org-type accounts |
| Endpoints | 10 | List, isolate, tamper protection, scans, migrations |
| Endpoint Groups | 8 | Group CRUD + member management |
| Policies | 5 | Full CRUD for all policy types |
| Alerts | 4 | List, get, acknowledge, search |
| Detections | 6 | Query-based detection search, grouping, counts |
| SIEM | 2 | Events and alerts for SIEM integration |
| XDR Data Lake | 6 | SQL queries, saved queries, categories |
| Live Discover | 9 | Real-time queries, saved queries, categories |
| Security Settings | 14 | Tamper, exclusions, web control, tags |
| Allowed/Blocked Items | 9 | SHA256 hash, certificate, path allow/block lists |
| Exploit Mitigation | 4 | Application-level exploit protection |
| IPS & Isolation | 8 | Network IPS and isolation exclusion management |
| Firewalls | 12 | Firewall CRUD, groups, firmware upgrades |
| DNS Protection | 15 | Locations, policies, custom domain lists |
| Email | 10 | Quarantine, mailboxes, post-delivery clawback |
| Directory | 11 | User and user group full CRUD |
| Tenant Admin | 10 | Tenant admin CRUD, role assignments, custom roles |
| Account Health | 3 | Health check reports, snooze, historical scores |
| Cases | 4 | Investigation case management |
| Software | 2 | Installer downloads, packages |

## Prerequisites

1. **Sophos Central Partner Account** with Super Admin access
2. **API Credentials** (Service Principal):
   - Go to Sophos Central Partner Dashboard
   - Navigate to **Settings & Policies** → **API Credentials Management**
   - Click **Add Credential**
   - Select role: **Service Principal Super Admin**
   - Copy the **Client ID** and **Client Secret** (secret is shown only once)
3. **Node.js** v18 or later (for native `fetch` support)

## Setup

### 1. Install Dependencies

```bash
cd "/Volumes/WD3000/Sophos MCP"
npm install
```

### 2. Configure Credentials

```bash
cp .env.example .env
# Edit .env with your Client ID and Client Secret
```

### 3. Build

```bash
npm run build
```

### 4. Configure in Gemini / Claude Desktop / Cursor

Add to your MCP configuration:

```json
{
  "mcpServers": {
    "sophos-mcp": {
      "command": "node",
      "args": ["/Volumes/WD3000/Sophos MCP/build/index.js"],
      "env": {
        "SOPHOS_CLIENT_ID": "your-client-id",
        "SOPHOS_CLIENT_SECRET": "your-client-secret"
      }
    }
  }
}
```

## Development

```bash
# Run in development mode (auto-reload)
npm run dev

# Test with MCP Inspector
npx @modelcontextprotocol/inspector node build/index.js
```

## Architecture

```
src/
├── index.ts                          # Entry point, registers all 23 modules
├── config.ts                         # Environment validation
├── auth/
│   └── auth-manager.ts               # OAuth2 token management
├── client/
│   ├── sophos-client.ts              # HTTP client (retry, rate limit)
│   └── tenant-router.ts             # Tenant → regional API host mapping
├── tools/                            # 23 tool files, 171 tools total
│   ├── auth-tools.ts                 # 2 — authenticate, whoami
│   ├── partner-tools.ts              # 15 — tenants, admins, roles, billing
│   ├── organization-tools.ts         # 2 — org tenant listing
│   ├── endpoint-tools.ts             # 10 — endpoints, isolation, tamper
│   ├── group-tools.ts                # 8 — endpoint groups + members
│   ├── policy-tools.ts               # 5 — policies CRUD
│   ├── alert-tools.ts                # 4 — alerts, actions
│   ├── detections-tools.ts           # 6 — detection queries
│   ├── siem-tools.ts                 # 2 — SIEM events/alerts
│   ├── xdr-tools.ts                  # 6 — XDR Data Lake queries
│   ├── live-discover-tools.ts        # 9 — Live Discover queries
│   ├── settings-tools.ts             # 14 — exclusions, web control, tags
│   ├── allowed-blocked-tools.ts      # 9 — allow/block lists
│   ├── exploit-mitigation-tools.ts   # 4 — exploit mitigation
│   ├── ips-exclusion-tools.ts        # 8 — IPS + isolation exclusions
│   ├── firewall-tools.ts             # 12 — firewall CRUD, firmware
│   ├── dns-protection-tools.ts       # 15 — DNS protection
│   ├── email-tools.ts                # 10 — quarantine, mailboxes
│   ├── directory-tools.ts            # 11 — users, user groups
│   ├── tenant-admin-tools.ts         # 10 — tenant admin management
│   ├── account-health-tools.ts       # 3 — health checks
│   ├── cases-tools.ts                # 4 — investigation cases
│   └── software-tools.ts            # 2 — downloads, packages
└── types/
    └── sophos-types.ts               # TypeScript interfaces
```

## License

MIT
