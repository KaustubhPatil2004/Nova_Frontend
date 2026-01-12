
/* ------------------------------------------------------------------ */
/* API Call */

import { LoginRequest, LoginResponse, ValidateTokenResponse } from "@/types/login.types";
import ApiClient, { ApiResponse } from "@/utils/api-client";

/* ------------------------------------------------------------------ */
export async function login(
  payload: LoginRequest
): Promise<ApiResponse<LoginResponse>> {
  const response = await ApiClient.request<LoginResponse>({
    url: `${import.meta.env.VITE_BASE_URL}/user/login`,
    method: "POST",
    body: payload
  });

  return response;
}

export async function validateToken(token:string):Promise<ApiResponse<ValidateTokenResponse>>{
  const response = await ApiClient.request<ValidateTokenResponse>({
    url: `${import.meta.env.VITE_BASE_URL}/user/validate-token?token=${token}`,
    method: "GET",
  });
  return response;
}