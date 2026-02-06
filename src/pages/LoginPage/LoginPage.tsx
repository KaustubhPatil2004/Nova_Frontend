import { useEffect, useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Alert,
  CircularProgress,
  useTheme,
  Paper,
} from "@mui/material";
import { useLogin } from "@/hooks/useLogin";
import { toast } from "react-toastify";
import { validateToken } from "@/api/login.api";
import { AutoAwesome } from "@mui/icons-material";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { handleLogin, loading, error } = useLogin();
  const theme = useTheme();

  useEffect(() => {
    async function checkAuth() {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("Authorization="));
      const response = await validateToken(token ? token.split("=")[1] : "");
      if (response.data.isValid) {
        window.location.href = "/dashboard";
        return;
      }
    }
    checkAuth();
  }, []);

  const onLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter both email and password.");
      return;
    }
    try {
      const success = await handleLogin({ email, password });
      if (success) {
        window.location.href = "/dashboard";
      }
    } catch (err) {
      toast.error("Login failed. Please try again.");
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100vw",
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        alignItems: "stretch",
        background: `linear-gradient(120deg, #e6f1fa 0%, #f4f8fb 100%)`,
      }}
    >
      {/* Left: Login Form */}
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          px: { xs: 2, md: 8 },
          py: { xs: 4, md: 0 },
          background: "#fff",
          boxShadow: { xs: "none", md: "0 8px 32px 0 rgba(0,93,172,0.10)" },
          borderRadius: { xs: 0, md: 4 },
          m: { xs: 0, md: 4 },
        }}
      >
        {/* Refined Logo */}
        <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              background: "linear-gradient(135deg, #005DAC 60%, #3383c6 100%)",
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mr: 1.5,
              boxShadow: "0 2px 8px rgba(0,93,172,0.10)",
            }}
          >
            <AutoAwesome sx={{ fontSize: 28, color: "#fff" }} />
          </Box>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 800,
              letterSpacing: 1.5,
              color: "#005DAC",
              fontFamily: "Inter, Roboto, Helvetica, Arial, sans-serif",
              fontSize: "2rem",
              textShadow: "0 2px 8px rgba(0,93,172,0.10)",
            }}
          >
            NOVA
          </Typography>
        </Box>
        <Typography
          variant="subtitle1"
          sx={{ mb: 3, color: "#4a5568", fontWeight: 500 }}
        >
          Sign into your account
        </Typography>
        {error && (
          <Alert severity="error" sx={{ mb: 2, width: "100%" }}>
            {error}
          </Alert>
        )}
        <Paper
          elevation={0}
          sx={{ width: "100%", maxWidth: 350, p: 0, background: "transparent" }}
        >
          <form onSubmit={onLoginSubmit} style={{ width: "100%" }}>
            <TextField
              label="Email address"
              type="email"
              fullWidth
              size="medium"
              margin="normal"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              sx={{ background: "#f4f8fb", borderRadius: 2, mb: 1 }}
              autoComplete="username"
            />
            <TextField
              label="Password"
              type="password"
              fullWidth
              size="medium"
              margin="normal"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              sx={{ background: "#f4f8fb", borderRadius: 2, mb: 1 }}
              autoComplete="current-password"
            />
            <Button
              fullWidth
              variant="contained"
              sx={{
                mt: 2,
                mb: 1,
                borderRadius: 2,
                fontWeight: 700,
                fontSize: 16,
                textTransform: "none",
                py: 1.2,
                boxShadow: "0 2px 8px rgba(0,93,172,0.10)",
                background: "linear-gradient(90deg, #005DAC 0%, #3383c6 100%)",
              }}
              type="submit"
              disabled={loading}
            >
              {loading ? <CircularProgress size={20} /> : "Log In"}
            </Button>
          </form>
        </Paper>
      </Box>
      {/* Right: Illustration */}
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: { xs: "none", md: "flex" },
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(235deg, #1a2638 0%, #005DAC 100%)",
        }}
      >
        <img
          src="/image.png"
          alt="Login Illustration"
          style={{
            width: "90%",
            maxWidth: 500,
            height: "auto",
            borderRadius: 0,
            boxShadow: "none",
            background: "transparent",
          }}
        />
      </Box>
    </Box>
  );
}
