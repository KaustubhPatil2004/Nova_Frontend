import { useEffect, useMemo, useState } from "react";
import { Link as RouterLink, useNavigate, useSearchParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Link,
  TextField,
  Typography,
} from "@mui/material";
import {
  ArrowBack,
  CheckCircle,
  LinkOff,
  LockOutlined,
  RadioButtonUnchecked,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import { getApiErrorMessage, resetPassword, validateResetLink } from "@/api/login.api";
import AuthCardLayout from "./AuthCardLayout";
import { authButtonSx, authLinkSx } from "./authStyles";

// Must stay in sync with the backend rules (forgot-password.dto.ts).
const PASSWORD_RULES: { label: string; test: (p: string) => boolean }[] = [
  { label: "At least 8 characters", test: (p) => p.length >= 8 },
  { label: "One upper-case letter", test: (p) => /[A-Z]/.test(p) },
  { label: "One lower-case letter", test: (p) => /[a-z]/.test(p) },
  { label: "One number", test: (p) => /\d/.test(p) },
  { label: "One special character", test: (p) => /[^A-Za-z0-9]/.test(p) },
];

type LinkState = "checking" | "valid" | "invalid";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const email = searchParams.get("email") || "";
  const token = searchParams.get("token") || "";

  const [linkState, setLinkState] = useState<LinkState>("checking");
  const [linkError, setLinkError] = useState<string>("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check the link before showing the form, so an expired link is reported up front
  // instead of after the user has typed a new password.
  useEffect(() => {
    let cancelled = false;
    async function check() {
      if (!email || !token) {
        setLinkError("This reset link is incomplete. Please request a new one.");
        setLinkState("invalid");
        return;
      }
      const response = await validateResetLink(email, token);
      if (cancelled) return;
      if (response.status === 200 && response.data?.isValid) {
        setLinkState("valid");
      } else {
        setLinkError(getApiErrorMessage(response.data, "Reset link is invalid or has expired. Please request a new one."));
        setLinkState("invalid");
      }
    }
    check();
    return () => { cancelled = true; };
  }, [email, token]);

  const ruleResults = useMemo(() => PASSWORD_RULES.map((r) => ({ ...r, ok: r.test(password) })), [password]);
  const allRulesMet = ruleResults.every((r) => r.ok);
  const passwordsMatch = password === confirmPassword;
  const showMismatch = confirmTouched && confirmPassword.length > 0 && !passwordsMatch;

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setConfirmTouched(true);
    if (!passwordsMatch) {
      setError("Passwords do not match. Please keep both passwords the same.");
      return;
    }
    if (!allRulesMet) {
      setError("Please choose a password that meets all the requirements below.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await resetPassword({ email, token, password, confirmPassword });
      if (response.status >= 200 && response.status < 300 && response.data?.success) {
        // Any session cookie is now invalid on the server; drop it so the login page doesn't bounce.
        document.cookie = "Authorization=; path=/; max-age=0";
        navigate("/login?reset=success", { replace: true });
      } else {
        setError(getApiErrorMessage(response.data, "Unable to reset password. Please try again."));
      }
    } catch {
      setError("Unable to reset password. Please try again.");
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

  if (linkState === "checking") {
    return (
      <AuthCardLayout title="Reset password" subtitle="Checking your reset link…">
        <Box sx={{ display: "flex", justifyContent: "center", my: 3 }}>
          <CircularProgress />
        </Box>
      </AuthCardLayout>
    );
  }

  if (linkState === "invalid") {
    return (
      <AuthCardLayout title="Link expired">
        <Box sx={{ display: "flex", justifyContent: "center", my: 2 }}>
          <LinkOff sx={{ fontSize: 56, color: "#d03b3b" }} />
        </Box>
        <Alert severity="error" sx={{ mb: 3 }}>{linkError}</Alert>
        <Button fullWidth variant="contained" component={RouterLink} to="/forgot-password" sx={authButtonSx}>
          Request a new link
        </Button>
        {backToLogin}
      </AuthCardLayout>
    );
  }

  const passwordAdornment = (show: boolean, toggle: () => void) => ({
    startAdornment: (
      <InputAdornment position="start">
        <LockOutlined sx={{ color: "#94a3b8", fontSize: 20 }} />
      </InputAdornment>
    ),
    endAdornment: (
      <InputAdornment position="end">
        <IconButton onClick={toggle} edge="end" size="small" aria-label={show ? "Hide password" : "Show password"}>
          {show ? <VisibilityOff sx={{ fontSize: 20 }} /> : <Visibility sx={{ fontSize: 20 }} />}
        </IconButton>
      </InputAdornment>
    ),
  });

  return (
    <AuthCardLayout
      title="Set a new password"
      subtitle={<>for <b style={{ color: "#0f172a" }}>{email}</b></>}
    >
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <form onSubmit={onSubmit} noValidate>
        <Typography sx={{ fontSize: "0.875rem", fontWeight: 600, color: "#334155", mb: 0.75 }}>
          New password
        </Typography>
        <TextField
          placeholder="Enter new password"
          type={showPassword ? "text" : "password"}
          fullWidth
          autoFocus
          value={password}
          onChange={(e) => { setPassword(e.target.value); if (error) setError(null); }}
          autoComplete="new-password"
          InputProps={passwordAdornment(showPassword, () => setShowPassword((v) => !v))}
          sx={{ mb: 1.5, "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
        />

        <Box sx={{ mb: 2.5, pl: 0.5 }}>
          {ruleResults.map((rule) => (
            <Box key={rule.label} sx={{ display: "flex", alignItems: "center", gap: 0.75, py: 0.15 }}>
              {rule.ok
                ? <CheckCircle sx={{ fontSize: 15, color: "#0ca30c" }} />
                : <RadioButtonUnchecked sx={{ fontSize: 15, color: "#94a3b8" }} />}
              <Typography sx={{ fontSize: "0.78rem", color: rule.ok ? "#0ca30c" : "#64748b" }}>{rule.label}</Typography>
            </Box>
          ))}
        </Box>

        <Typography sx={{ fontSize: "0.875rem", fontWeight: 600, color: "#334155", mb: 0.75 }}>
          Confirm password
        </Typography>
        <TextField
          placeholder="Re-enter new password"
          type={showConfirm ? "text" : "password"}
          fullWidth
          value={confirmPassword}
          onChange={(e) => { setConfirmPassword(e.target.value); if (error) setError(null); }}
          onBlur={() => setConfirmTouched(true)}
          autoComplete="new-password"
          error={showMismatch}
          helperText={showMismatch ? "Passwords do not match. Please keep both passwords the same." : " "}
          InputProps={passwordAdornment(showConfirm, () => setShowConfirm((v) => !v))}
          sx={{ mb: 1.5, "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
        />

        <Button
          fullWidth
          variant="contained"
          type="submit"
          disabled={loading || !password || !confirmPassword}
          sx={authButtonSx}
        >
          {loading ? <CircularProgress size={20} color="inherit" /> : "Reset password"}
        </Button>
      </form>

      {backToLogin}
    </AuthCardLayout>
  );
}
