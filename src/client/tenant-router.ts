import { sophosClient } from "./sophos-client.js";
import type { WhoAmIResponse, Tenant, PaginatedResponse } from "../types/sophos-types.js";

const GLOBAL_API_URL = "https://api.central.sophos.com";
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

interface TenantCacheEntry {
  tenant: Tenant;
  apiHost: string;
}

export class TenantRouter {
  private whoAmI: WhoAmIResponse | null = null;
  private tenantCache = new Map<string, TenantCacheEntry>();
  private tenantCacheUpdatedAt: number = 0;
  private allTenants: Tenant[] = [];

  /**
   * Call the WhoAmI API to discover identity and API hosts.
   */
  async getWhoAmI(): Promise<WhoAmIResponse> {
    if (this.whoAmI) return this.whoAmI;

    const response = await sophosClient.get<WhoAmIResponse>(
      `${GLOBAL_API_URL}/whoami/v1`
    );

    this.whoAmI = response.data;
    console.error(
      `[sophos-mcp] Identity: ${this.whoAmI.idType} (${this.whoAmI.id})`
    );

    return this.whoAmI;
  }

  /**
   * Get the partner/organization ID.
   */
  async getId(): Promise<string> {
    const whoAmI = await this.getWhoAmI();
    return whoAmI.id;
  }

  /**
   * Get the identity type (partner, organization, tenant).
   */
  async getIdType(): Promise<string> {
    const whoAmI = await this.getWhoAmI();
    return whoAmI.idType;
  }

  /**
   * Get the correct regional API host for a tenant.
   */
  async getApiHost(tenantId: string): Promise<string> {
    // Check cache
    const cached = this.tenantCache.get(tenantId);
    if (cached && Date.now() - this.tenantCacheUpdatedAt < CACHE_TTL_MS) {
      return cached.apiHost;
    }

    // Refresh tenant list
    await this.refreshTenantCache();

    const entry = this.tenantCache.get(tenantId);
    if (!entry) {
      throw new Error(
        `Tenant ${tenantId} not found. Use sophos_list_tenants to see available tenants.`
      );
    }

    return entry.apiHost;
  }

  /**
   * List all managed tenants.
   */
  async listTenants(pageSize: number = 100): Promise<Tenant[]> {
    // Use cache if fresh
    if (
      this.allTenants.length > 0 &&
      Date.now() - this.tenantCacheUpdatedAt < CACHE_TTL_MS
    ) {
      return this.allTenants;
    }

    await this.refreshTenantCache(pageSize);
    return this.allTenants;
  }

  /**
   * Get a specific tenant by ID.
   */
  async getTenant(tenantId: string): Promise<Tenant | undefined> {
    const tenants = await this.listTenants();
    return tenants.find((t) => t.id === tenantId);
  }

  /**
   * Refresh the tenant cache by fetching all tenants from the Partner/Organization API.
   */
  private async refreshTenantCache(pageSize: number = 100): Promise<void> {
    const whoAmI = await this.getWhoAmI();
    const tenants: Tenant[] = [];

    let page: string | undefined;
    const idType = whoAmI.idType;
    const apiPath =
      idType === "partner" ? "partner" : idType === "organization" ? "organization" : null;

    if (!apiPath) {
      // Direct tenant — only one tenant (self)
      if (whoAmI.apiHosts.dataRegion) {
        const selfTenant: Tenant = {
          id: whoAmI.id,
          name: "Self",
          apiHost: whoAmI.apiHosts.dataRegion,
        };
        tenants.push(selfTenant);
      }
    } else {
      // Fetch all tenants with pagination
      const idHeader =
        idType === "partner"
          ? { partnerId: whoAmI.id }
          : { organizationId: whoAmI.id };

      do {
        const params: Record<string, string | number> = { pageSize };
        if (page) params.pageFromKey = page;

        const response = await sophosClient.get<PaginatedResponse<Tenant>>(
          `${GLOBAL_API_URL}/${apiPath}/v1/tenants`,
          { params, ...idHeader }
        );

        if (response.data.items) {
          tenants.push(...response.data.items);
        }

        page = response.data.pages?.nextKey;
      } while (page);
    }

    // Update cache
    this.allTenants = tenants;
    this.tenantCache.clear();

    for (const tenant of tenants) {
      const apiHost =
        tenant.apiHost ||
        (tenant.dataRegion
          ? `https://api-${tenant.dataRegion}.central.sophos.com`
          : whoAmI.apiHosts.dataRegion || GLOBAL_API_URL);

      this.tenantCache.set(tenant.id, { tenant, apiHost });
    }

    this.tenantCacheUpdatedAt = Date.now();

    console.error(
      `[sophos-mcp] Cached ${tenants.length} tenants`
    );
  }

  /**
   * Clear the cached data (force refresh on next request).
   */
  clearCache(): void {
    this.whoAmI = null;
    this.tenantCache.clear();
    this.tenantCacheUpdatedAt = 0;
    this.allTenants = [];
  }
}

// Singleton instance
export const tenantRouter = new TenantRouter();
