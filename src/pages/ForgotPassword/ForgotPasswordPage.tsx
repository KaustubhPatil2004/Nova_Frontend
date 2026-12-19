import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { Alert, Box, Button, CircularProgress, InputAdornment, Link, TextField, Typography } from "@mui/material";
import { ArrowBack, MailOutline, MarkEmailReadOutlined } from "@mui/icons-material";
import { forgotPassword, getApiErrorMessage } from "@/api/login.api";
import AuthCardLayout from "./AuthCardLayout";
import { authButtonSx, authLinkSx } from "./authStyles";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!EMAIL_REGEX.test(trimmed)) {
      setError("Please enter a valid email address");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await forgotPassword(trimmed);
      if (response.status >= 200 && response.status < 300 && response.data?.success) {
        setSentMessage(response.data.message);
      } else {
        setError(getApiErrorMessage(response.data, "Unable to send reset link. Please try again."));
      }
    } catch {
      setError("Unable to send reset link. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const backToLogin = (
    <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
      <Link component={RouterLink} to="/login" sx={{ ...authLinkSx, display: "inline-flex", alignItems: "center", gap: 0.5 }}>
        <ArrowBack sx={{ fontSize: 16 }} /> Back to login
      </Link>
    </Box>
  );

  if (sentMessage) {
    return (
      <AuthCardLayout title="Check your email">
        <Box sx={{ display: "flex", justifyContent: "center", my: 2 }}>
          <MarkEmailReadOutlined sx={{ fontSize: 56, color: "#0ca30c" }} />
        </Box>
        <Alert severity="success" sx={{ mb: 2 }}>{sentMessage}</Alert>
        <Typography sx={{ color: "#64748b", fontSize: "0.85rem", textAlign: "center" }}>
          Didn't get it? Check your spam folder, or{" "}
          <Link component="button" type="button" sx={authLinkSx} onClick={() => { setSentMessage(null); setError(null); }}>
            try again
          </Link>
          .
        </Typography>
        {backToLogin}
      </AuthCardLayout>
    );
  }

  return (
    <AuthCardLayout
      title="Forgot your password?"
      subtitle="Enter the email address of your NOVA account and we'll send you a link to reset your password."
    >
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <form onSubmit={onSubmit} noValidate>
        <Typography sx={{ fontSize: "0.875rem", fontWeight: 600, color: "#334155", mb: 0.75 }}>
          Email address
        </Typography>
        <TextField
          placeholder="Enter your email"
          type="email"
          fullWidth
          autoFocus
          value={email}
          onChange={(e) => { setEmail(e.target.value); if (error) setError(null); }}
          autoComplete="username"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <MailOutline sx={{ color: "#94a3b8", fontSize: 20 }} />
              </InputAdornment>
            ),
          }}
          sx={{ mb: 3, "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
        />
        <Button fullWidth variant="contained" type="submit" disabled={loading || !email.trim()} sx={authButtonSx}>
          {loading ? <CircularProgress size={20} color="inherit" /> : "Send reset link"}
        </Button>
      </form>

      {backToLogin}
    </AuthCardLayout>
  );
}
