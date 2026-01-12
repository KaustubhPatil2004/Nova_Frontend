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
