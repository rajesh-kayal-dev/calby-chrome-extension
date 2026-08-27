/**
 * Calby Extension Configuration
 * Configuration parameters for Calby Web URL, API base URL, and Extension store URL.
 */

export interface CalbyExtensionConfig {
  webUrl: string;
  apiBaseUrl: string;
  extensionStoreUrl?: string;
}

export const config: CalbyExtensionConfig = {
  webUrl: import.meta.env?.VITE_CALBY_WEB_URL || "http://localhost:3000",
  apiBaseUrl: import.meta.env?.VITE_EXTENSION_API_BASE_URL || "http://localhost:4000",
  extensionStoreUrl: import.meta.env?.VITE_EXTENSION_STORE_URL || undefined,
};
