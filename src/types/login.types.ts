/* ------------------------------------------------------------------ */
/* Types */
/* ------------------------------------------------------------------ */
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  isSuccessful: boolean;
  token?: string;
  message: string;
}

export interface ValidateTokenResponse {
  isValid: boolean;
  message: string;
}

/* Forgot / reset password ------------------------------------------ */
export interface ForgotPasswordResponse {
  success: boolean;
  message: string;
}

export interface ValidateResetLinkResponse {
  isValid: boolean;
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  token: string;
  password: string;
  confirmPassword: string;
}

export interface ResetPasswordResponse {
  success: boolean;
  message: string;
}

/** NestJS error body: `message` is a string, or an array of validation messages. */
export interface ApiErrorBody {
  statusCode?: number;
  message?: string | string[];
  error?: string;
}

export interface TeamSquad {
  team: string;
  squad: string;
}
export interface User {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  email: string;
  teams: TeamSquad[];
  role: string;
}