
/* ------------------------------------------------------------------ */
/* API Call */

import {
  ApiErrorBody,
  ForgotPasswordResponse,
  LoginRequest,
  LoginResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  User,
  ValidateResetLinkResponse,
  ValidateTokenResponse,
} from "@/types/login.types";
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

/* Forgot / reset password ------------------------------------------ */
export async function forgotPassword(email: string): Promise<ApiResponse<ForgotPasswordResponse>> {
  return ApiClient.request<ForgotPasswordResponse>({
    url: `${import.meta.env.VITE_BASE_URL}/user/forgot-password`,
    method: "POST",
    body: { email },
  });
}

export async function validateResetLink(email: string, token: string): Promise<ApiResponse<ValidateResetLinkResponse>> {
  const query = new URLSearchParams({ email, token }).toString();
  return ApiClient.request<ValidateResetLinkResponse>({
    url: `${import.meta.env.VITE_BASE_URL}/user/reset-password/validate?${query}`,
    method: "GET",
  });
}

export async function resetPassword(payload: ResetPasswordRequest): Promise<ApiResponse<ResetPasswordResponse>> {
  return ApiClient.request<ResetPasswordResponse>({
    url: `${import.meta.env.VITE_BASE_URL}/user/reset-password`,
    method: "POST",
    body: payload,
  });
}

/** Pull a readable message out of a NestJS error body. */
export function getApiErrorMessage(body: unknown, fallback: string): string {
  const message = (body as ApiErrorBody | undefined)?.message;
  if (Array.isArray(message)) return message[0] || fallback;
  return message || fallback;
}

export async function fetchUsersSummary(): Promise<ApiResponse<User[]>> {
  const response = await ApiClient.request<User[]>({
    url: `${import.meta.env.VITE_BASE_URL}/user/summary`,
    method: "GET",
  });
  return response;
}

export async function addTeamSquadToUserApi(id: string, team: string, squad: string): Promise<ApiResponse<{ message: string }>> {
  const response = await ApiClient.request<{ message: string }>({
    url: `${import.meta.env.VITE_BASE_URL}/user/${id}/add-teamsquad`,
    method: "POST",
    body: { team, squad }
  });
  return response;
}

export async function removeTeamSquadFromUserApi(id: string, team: string, squad: string): Promise<ApiResponse<{ message: string }>> {
  const response = await ApiClient.request<{ message: string }>({
    url: `${import.meta.env.VITE_BASE_URL}/user/${id}/remove-teamsquad`,
    method: "POST",
    body: { team, squad }
  });
  return response;
}

export async function deleteUser(id: string): Promise<ApiResponse<{ message: string }>> {
  const response = await ApiClient.request<{ message: string }>({
    url: `${import.meta.env.VITE_BASE_URL}/user/${id}`,
    method: "DELETE",
  });
  return response;
}

export async function addUserApi(newUser: User): Promise<ApiResponse<{ userId: string; message: string }>> {
  const response = await ApiClient.request<{ userId: string; message: string }>({
    url: `${import.meta.env.VITE_BASE_URL}/user`,
    method: "POST",
    body: newUser
  });
  return response;
}