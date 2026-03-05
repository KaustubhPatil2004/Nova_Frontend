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