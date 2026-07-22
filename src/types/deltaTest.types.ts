/** Non-secret view of the DeltaTest integration. The API key is never returned. */
export interface DeltaTestConfigStatus {
  baseUrl: string;
  /** NOVA's public web address, used to build the result links sent to DeltaTest. */
  novaWebUrl: string;
  isApiKeyConfigured: boolean;
  enabled: boolean;
  isConfigured: boolean;
  /** Where the effective settings came from — DB config wins over env vars. */
  source: 'database' | 'environment' | 'none';
}

export interface SaveDeltaTestConfigBody {
  baseUrl?: string;
  novaWebUrl?: string;
  /** Omit to keep the stored key; send "" to clear it. */
  apiKey?: string;
  enabled?: boolean;
}
