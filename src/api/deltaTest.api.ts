import ApiClient, { ApiResponse } from '@/utils/api-client';
import type { DeltaTestConfigStatus, SaveDeltaTestConfigBody } from '@/types/deltaTest.types';

interface Wrapped<T> {
  success: boolean;
  message?: string;
  data: T;
}

/** Current DeltaTest integration status. Never includes the API key itself. */
export async function getDeltaTestConfig(): Promise<ApiResponse<Wrapped<DeltaTestConfigStatus>>> {
  return ApiClient.request<Wrapped<DeltaTestConfigStatus>>({
    method: 'GET',
    url: `${import.meta.env.VITE_BASE_URL}/delta-test/config`,
  });
}

/**
 * Save the base url / API key / enabled flag. Omit `apiKey` to keep the stored one — the
 * key is write-only, so the UI can never read it back to re-send it.
 */
export async function saveDeltaTestConfig(
  body: SaveDeltaTestConfigBody,
): Promise<ApiResponse<Wrapped<DeltaTestConfigStatus>>> {
  return ApiClient.request<Wrapped<DeltaTestConfigStatus>>({
    method: 'PUT',
    url: `${import.meta.env.VITE_BASE_URL}/delta-test/config`,
    body,
  });
}

/** Forget the stored API key, leaving the base url in place. */
export async function clearDeltaTestApiKey(): Promise<ApiResponse<Wrapped<DeltaTestConfigStatus>>> {
  return ApiClient.request<Wrapped<DeltaTestConfigStatus>>({
    method: 'DELETE',
    url: `${import.meta.env.VITE_BASE_URL}/delta-test/config/api-key`,
  });
}
