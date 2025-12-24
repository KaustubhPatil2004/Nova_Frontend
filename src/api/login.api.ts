
/* ------------------------------------------------------------------ */
/* API Call */

import { LoginRequest, LoginResponse } from "@/types/login.types";
import ApiClient, { ApiResponse } from "@/utils/api-client";

/* ------------------------------------------------------------------ */
export async function login(
  payload: LoginRequest
): Promise<ApiResponse<LoginResponse>> {
  const response = await ApiClient.request<LoginResponse>({
    url: `${import.meta.env.VITE_BASE_URL}/auth/login`,
    method: "POST",
    body: payload
  });

  return response;
}
