import { login } from "@/api/login.api";
import { LoginRequest } from "@/types/login.types";
import { useState } from "react";

export function useLogin() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (payload: LoginRequest) => {
    try {
      setLoading(true);
      setError(null);

      const response = await login(payload);

      if (!response.data.isSuccessful) {
        setError(response.data.message);
        return false;
      }

      // 🔹 Set token cookie here (React hook responsibility)
      if (response.data.token) {
        document.cookie = `Authorization=${response.data.token}; path=/; max-age=86400`; // 1 day expiry
      }

      return true;
    } catch (err) {
      setError("Unable to login. Please try again.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    handleLogin,
    loading,
    error,
  };
}
