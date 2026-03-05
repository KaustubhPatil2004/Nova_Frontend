
/* ------------------------------------------------------------------ */
/* API Call */

import { LoginRequest, LoginResponse, User, ValidateTokenResponse } from "@/types/login.types";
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