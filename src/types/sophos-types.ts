/** OAuth2 token response from id.sophos.com */
export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope: string;
  jti: string;
}

/** WhoAmI response */
export interface WhoAmIResponse {
  id: string;
  idType: "partner" | "organization" | "tenant";
  apiHosts: {
    global: string;
    dataRegion?: string;
  };
}

/** Tenant from Partner API */
export interface Tenant {
  id: string;
  name?: string;
  showAs?: string;
  dataGeography?: string;
  dataRegion?: string;
  billingType?: string;
  status?: string;
  apiHost?: string;
}

/** Paginated response wrapper */
export interface PaginatedResponse<T> {
  items: T[];
  pages?: {
    current: number;
    size: number;
    total: number;
    maxSize: number;
    fromKey?: string;
    nextKey?: string;
  };
}

/** Endpoint from Endpoint API */
export interface Endpoint {
  id: string;
  type: string;
  hostname: string;
  health?: {
    overall: string;
    threats?: { status: string };
    services?: { status: string };
  };
  os?: {
    isServer: boolean;
    platform: string;
    name: string;
    majorVersion: number;
    minorVersion: number;
    build: number;
  };
  ipv4Addresses?: string[];
  ipv6Addresses?: string[];
  macAddresses?: string[];
  associatedPerson?: {
    name: string;
    viaLogin: string;
    id?: string;
  };
  tamperProtectionEnabled?: boolean;
  isolation?: {
    status: string;
    adminIsolated?: boolean;
    selfIsolated?: boolean;
  };
  lastSeenAt?: string;
  assignedProducts?: Array<{
    code: string;
    version: string;
    status: string;
  }>;
  tenant?: { id: string };
  group?: { name: string; id?: string };
  online?: boolean;
}

/** Alert from Common API */
export interface Alert {
  id: string;
  allowedActions: string[];
  category: string;
  description: string;
  groupKey: string;
  managedAgent?: {
    id: string;
    type: string;
  };
  person?: {
    id: string;
  };
  product: string;
  raisedAt: string;
  severity: string;
  tenant?: { id: string };
  type: string;
}

/** Policy from Endpoint API */
export interface Policy {
  id: string;
  name: string;
  type: string;
  enabled: boolean;
  priority: number;
  appliesTo?: object;
  settings?: Record<string, unknown>;
}

/** Endpoint Group */
export interface EndpointGroup {
  id: string;
  name: string;
  description?: string;
  type: string;
  endpoints?: { total: number; itemsCount: number };
}

/** Firewall */
export interface Firewall {
  id: string;
  name: string;
  hostname: string;
  serialNumber?: string;
  firmwareVersion?: string;
  status?: string;
  groupId?: string;
  lastSeen?: string;
}

/** XDR Query Run */
export interface XdrQueryRun {
  id: string;
  status: string;
  result?: string;
  createdAt?: string;
  finishedAt?: string;
  from?: string;
  to?: string;
}

/** Directory User */
export interface DirectoryUser {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  exchangeLogin?: string;
  source?: {
    type: string;
  };
  groupIds?: string[];
}

/** Directory User Group */
export interface DirectoryUserGroup {
  id: string;
  name: string;
  description?: string;
  source?: {
    type: string;
  };
  usersTotal?: number;
}

/** Partner Admin */
export interface PartnerAdmin {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  roleAssignments?: Array<{
    roleId: string;
    scope?: {
      type: string;
      tenantId?: string;
    };
  }>;
}

/** Partner Role */
export interface PartnerRole {
  id: string;
  name: string;
  description?: string;
}

/** Software Download */
export interface SoftwareDownload {
  id: string;
  type: string;
  platform: string;
  productName: string;
  downloadUrl: string;
}

/** SIEM Event */
export interface SiemEvent {
  id: string;
  type: string;
  severity: string;
  endpoint_type?: string;
  endpoint_id?: string;
  source_info?: Record<string, unknown>;
  customer_id?: string;
  name?: string;
  when?: string;
}

/** Billing Usage */
export interface BillingUsage {
  items: Array<{
    tenantId: string;
    tenantName: string;
    product: string;
    quantity: number;
  }>;
}

/** Generic API error response */
export interface ApiError {
  error: string;
  correlationId?: string;
  requestId?: string;
  createdAt?: string;
  code?: string;
  message?: string;
}

/** HTTP method type */
export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
