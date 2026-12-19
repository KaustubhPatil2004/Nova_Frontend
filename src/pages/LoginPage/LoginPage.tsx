import { useEffect, useState } from "react";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
import {
  Box,
  Button,
  TextField,
  Typography,
  Alert,
  CircularProgress,
  InputAdornment,
  IconButton,
  Chip,
  Avatar,
} from "@mui/material";
import {
  MailOutline,
  LockOutlined,
  Visibility,
  VisibilityOff,
  KeyboardArrowDown,
  Dashboard as DashboardIcon,
  SpaceDashboardOutlined,
  DescriptionOutlined,
  AssignmentOutlined,
  PlayCircleOutline,
  AssessmentOutlined,
  BoltOutlined,
  VerifiedUserOutlined,
  ErrorOutline,
  CloudQueueOutlined,
  AutoFixHighOutlined,
  MonitorOutlined,
  PlayArrow,
  FolderShared,
} from "@mui/icons-material";
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { useLogin } from "@/hooks/useLogin";
import { toast } from "react-toastify";
import { validateToken } from "@/api/login.api";
import NovaIconTransparent from "@/assets/nova_logo_transparent.svg";
import NovaIconWhite from "@/assets/nova_logo_white.svg";

const trendData = [
  { day: "May 10", passed: 900, failed: 120 },
  { day: "May 11", passed: 1400, failed: 200 },
  { day: "May 12", passed: 1100, failed: 150 },
  { day: "May 13", passed: 1700, failed: 180 },
  { day: "May 14", passed: 1300, failed: 220 },
  { day: "May 15", passed: 1900, failed: 160 },
  { day: "May 16", passed: 1600, failed: 140 },
];

const recentExecutions = [
  { name: "Regression Suite", status: "Passed", time: "2m ago" },
  { name: "Checkout Flow", status: "Passed", time: "15m ago" },
  { name: "User Registration", status: "Failed", time: "1h ago" },
  { name: "Payment Gateway", status: "Passed", time: "2h ago" },
  { name: "API Smoke Suite", status: "Passed", time: "3h ago" },
];

const statTiles = [
  { label: "Total Workflows", value: "1,248", icon: <DescriptionOutlined sx={{ fontSize: 18 }} />, color: "#3383c6" },
  { label: "Pass Rate", value: "96.3%", icon: <VerifiedUserOutlined sx={{ fontSize: 18 }} />, color: "#0ca30c" },
  { label: "In Progress", value: "12", icon: <PlayCircleOutline sx={{ fontSize: 18 }} />, color: "#fab219" },
  { label: "Failed", value: "46", icon: <ErrorOutline sx={{ fontSize: 18 }} />, color: "#d03b3b" },
];

function squadStatusColor(passRate: number) {
  if (passRate >= 70) return "#0ca30c";
  if (passRate >= 40) return "#fab219";
  return "#d03b3b";
}

const squadSummary = [
  { name: "Squad A", passRate: 78 },
  { name: "Squad B", passRate: 45 },
  { name: "Squad C", passRate: 20 },
];

const sidebarItems = [
  { label: "Dashboard", icon: <SpaceDashboardOutlined sx={{ fontSize: 18 }} />, active: true },
  { label: "Actions", icon: <BoltOutlined sx={{ fontSize: 18 }} /> },
  { label: "Workflows", icon: <DescriptionOutlined sx={{ fontSize: 18 }} /> },
  { label: "Suites", icon: <AssignmentOutlined sx={{ fontSize: 18 }} /> },
  { label: "Global Props", icon: <FolderShared sx={{ fontSize: 18 }} /> },
  { label: "Executions", icon: <PlayCircleOutline sx={{ fontSize: 18 }} /> },
  { label: "Reports", icon: <AssessmentOutlined sx={{ fontSize: 18 }} /> },
];

const features = [
  {
    icon: <CloudQueueOutlined sx={{ fontSize: 28 }} />,
    title: "Cloud Native",
    description: "Scalable execution on secure cloud infrastructure",
  },
  {
    icon: <AutoFixHighOutlined sx={{ fontSize: 28 }} />,
    title: "Self-Healing Tests",
    description: "Smart locators that adapt to UI changes automatically",
  },
  {
    icon: <MonitorOutlined sx={{ fontSize: 28 }} />,
    title: "Live Execution",
    description: "Real-time streaming and detailed execution insights",
  },
];

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { handleLogin, loading, error } = useLogin();
  const [searchParams] = useSearchParams();
  const passwordResetDone = searchParams.get("reset") === "success";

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
    <Box sx={{ minHeight: "100vh", width: "100vw", display: "flex", flexDirection: "column" }}>
      <Box sx={{ flex: 1, display: "flex", flexDirection: { xs: "column", md: "row" } }}>
        {/* Left: Login Form */}
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            px: { xs: 3, md: 8 },
            py: { xs: 6, md: 0 },
            background: "#fff",
          }}
        >
          <Box sx={{ width: "100%", maxWidth: 380 }}>
            {/* Logo lockup */}
            <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mb: 4 }}>
              <img src={NovaIconTransparent} alt="NOVA Logo" style={{ width: 56, height: 56 }} />
              <Typography
                sx={{
                  fontWeight: 800,
                  letterSpacing: 3,
                  color: "#0f172a",
                  fontFamily: "'Inter', 'Roboto', sans-serif",
                  fontSize: "1.75rem",
                  mt: 1,
                }}
              >
                NOVA
              </Typography>
              <Typography sx={{ fontSize: "0.7rem", letterSpacing: 2, color: "#005DAC", fontWeight: 600, mt: 0.5 }}>
                NO-CODE VISUAL AUTOMATION
              </Typography>
            </Box>

            <Typography sx={{ fontWeight: 700, fontSize: "1.5rem", color: "#0f172a", textAlign: "center" }}>
              Welcome back
            </Typography>
            <Typography sx={{ color: "#64748b", textAlign: "center", mt: 0.5, mb: 3 }}>
              Sign in to continue to your workspace
            </Typography>

            {passwordResetDone && !error && (
              <Alert severity="success" sx={{ mb: 2, width: "100%" }}>
                Your password has been updated. Please log in with your new password.
              </Alert>
            )}

            {error && (
              <Alert severity="error" sx={{ mb: 2, width: "100%" }}>
                {error}
              </Alert>
            )}

            <form onSubmit={onLoginSubmit} style={{ width: "100%" }}>
              <Typography sx={{ fontSize: "0.875rem", fontWeight: 600, color: "#334155", mb: 0.75 }}>
                Email address
              </Typography>
              <TextField
                placeholder="Enter your email"
                type="email"
                fullWidth
                size="medium"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MailOutline sx={{ color: "#94a3b8", fontSize: 20 }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 2.5, "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
              />

              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.75 }}>
                <Typography sx={{ fontSize: "0.875rem", fontWeight: 600, color: "#334155" }}>
                  Password
                </Typography>
                <Typography
                  component={RouterLink}
                  to="/forgot-password"
                  sx={{ fontSize: "0.8rem", color: "#005DAC", fontWeight: 600, textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
                >
                  Forgot password?
                </Typography>
              </Box>
              <TextField
                placeholder="Enter your password"
                type={showPassword ? "text" : "password"}
                fullWidth
                size="medium"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined sx={{ color: "#94a3b8", fontSize: 20 }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword((v) => !v)} edge="end" size="small">
                        {showPassword ? <VisibilityOff sx={{ fontSize: 20 }} /> : <Visibility sx={{ fontSize: 20 }} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 3, "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
              />

              <Button
                fullWidth
                variant="contained"
                sx={{
                  borderRadius: 2,
                  fontWeight: 700,
                  fontSize: 16,
                  textTransform: "none",
                  py: 1.3,
                  boxShadow: "0 2px 8px rgba(0,93,172,0.10)",
                  background: "linear-gradient(90deg, #005DAC 0%, #3383c6 100%)",
                }}
                type="submit"
                disabled={loading}
              >
                {loading ? <CircularProgress size={20} color="inherit" /> : "Log In"}
              </Button>
            </form>
          </Box>
        </Box>

        {/* Right: Product showcase */}
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: { xs: "none", md: "flex" },
            flexDirection: "column",
            justifyContent: "center",
            px: 6,
            py: 6,
            background: "linear-gradient(160deg, #0b1a2e 0%, #0f2744 55%, #14345c 100%)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Chip
            label="NOVA PLATFORM"
            size="small"
            sx={{
              alignSelf: "flex-start",
              mb: 3,
              color: "#cfe3fb",
              backgroundColor: "rgba(255,255,255,0.08)",
              fontWeight: 700,
              letterSpacing: 1,
              fontSize: "0.7rem",
            }}
          />
          <Typography sx={{ color: "#fff", fontWeight: 800, fontSize: "2.25rem", lineHeight: 1.2, mb: 2 }}>
            Build. Automate. Accelerate.
          </Typography>
          <Typography sx={{ color: "#9fb4cc", fontSize: "1rem", mb: 4, maxWidth: 480 }}>
            The enterprise automation platform that empowers everyone to build reliable tests visually.
          </Typography>

          {/* Dashboard preview card — light theme, matches the real Dashboard exactly */}
          <Box
            sx={{
              display: "flex",
              borderRadius: 3,
              overflow: "hidden",
              border: "1px solid #e2e8f0",
              backgroundColor: "#fff",
              boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
            }}
          >
            {/* Mini sidebar */}
            <Box sx={{ width: 150, display: "flex", flexDirection: "column", borderRight: "1px solid #e2e8f0" }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, p: 2, background: "linear-gradient(135deg, #005DAC 0%, #004377 100%)" }}>
                <img src={NovaIconWhite} alt="NOVA" style={{ width: 20, height: 20 }} />
                <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: "0.8rem" }}>NOVA</Typography>
              </Box>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, p: 2, pt: 1.5, flex: 1 }}>
                {sidebarItems.map((item) => (
                  <Box
                    key={item.label}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      px: 1,
                      py: 0.6,
                      borderRadius: 1.5,
                      color: item.active ? "#005DAC" : "#64748b",
                      backgroundColor: item.active ? "rgba(0,93,172,0.1)" : "transparent",
                      fontWeight: item.active ? 600 : 400,
                      fontSize: "0.7rem",
                    }}
                  >
                    {item.icon}
                    {item.label}
                  </Box>
                ))}
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, p: 1.5, borderTop: "1px solid #e2e8f0" }}>
                <Avatar sx={{ width: 24, height: 24, fontSize: "0.7rem", bgcolor: "#3383c6" }}>AR</Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ color: "#1e293b", fontSize: "0.65rem", fontWeight: 600 }}>Arjun Rao</Typography>
                  <Typography sx={{ color: "#94a3b8", fontSize: "0.6rem" }}>QA Lead</Typography>
                </Box>
                <KeyboardArrowDown sx={{ color: "#94a3b8", fontSize: 16, ml: "auto" }} />
              </Box>
            </Box>

            {/* Main preview content */}
            <Box sx={{ flex: 1, p: 2.5, minWidth: 0, backgroundColor: "#fafafa" }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 2 }}>
                <DashboardIcon sx={{ color: "#0f172a", fontSize: 16 }} />
                <Typography sx={{ color: "#0f172a", fontWeight: 700, fontSize: "0.9rem" }}>Dashboard</Typography>
              </Box>

              {/* Stat tiles */}
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 1, mb: 2 }}>
                {statTiles.map((tile) => (
                  <Box key={tile.label} sx={{ backgroundColor: "#fff", border: "1px solid #e2e8f0", borderRadius: 2, p: 1.25 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.5 }}>
                      <Typography sx={{ color: "#64748b", fontSize: "0.6rem" }}>{tile.label}</Typography>
                      <Box sx={{ color: tile.color, backgroundColor: `${tile.color}1a`, borderRadius: 1, p: 0.4, display: "flex" }}>{tile.icon}</Box>
                    </Box>
                    <Typography sx={{ color: "#0f172a", fontWeight: 700, fontSize: "1rem" }}>{tile.value}</Typography>
                  </Box>
                ))}
              </Box>

              {/* Trend chart + recent executions */}
              <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
                <Box sx={{ flex: 1.4, backgroundColor: "#fff", border: "1px solid #e2e8f0", borderLeft: "3px solid #14345c", borderRadius: 2, p: 1.25 }}>
                  <Typography sx={{ color: "#0f172a", fontSize: "0.65rem", fontWeight: 600, mb: 0.5 }}>
                    Execution Trend
                  </Typography>
                  <Box sx={{ height: 90 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trendData} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
                        <defs>
                          <linearGradient id="passedFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#0ca30c" stopOpacity={0.3} />
                            <stop offset="100%" stopColor="#0ca30c" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="day" hide />
                        <Tooltip
                          contentStyle={{ backgroundColor: "#fff", border: "1px solid #e2e8f0", fontSize: "0.65rem" }}
                        />
                        <Area type="monotone" dataKey="passed" stroke="#0ca30c" fill="url(#passedFill)" strokeWidth={1.5} />
                        <Area type="monotone" dataKey="failed" stroke="#d03b3b" fillOpacity={0} strokeWidth={1.5} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </Box>
                </Box>

                <Box sx={{ flex: 1, backgroundColor: "#fff", border: "1px solid #e2e8f0", borderLeft: "3px solid #14345c", borderRadius: 2, p: 1.25 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                    <Typography sx={{ color: "#0f172a", fontSize: "0.65rem", fontWeight: 600 }}>
                      Recent Executions
                    </Typography>
                    <Typography sx={{ color: "#005DAC", fontSize: "0.6rem" }}>View all</Typography>
                  </Box>
                  {recentExecutions.map((run) => (
                    <Box key={run.name} sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", py: 0.4 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, minWidth: 0 }}>
                        <PlayArrow sx={{ fontSize: 12, color: "#94a3b8" }} />
                        <Typography sx={{ color: "#334155", fontSize: "0.6rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {run.name}
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, flexShrink: 0 }}>
                        <Typography sx={{ fontSize: "0.6rem", color: run.status === "Passed" ? "#0ca30c" : "#d03b3b" }}>
                          {run.status}
                        </Typography>
                        <Typography sx={{ fontSize: "0.55rem", color: "#94a3b8" }}>{run.time}</Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Box>

              {/* Squad-wise summary — mirrors the real Dashboard's ring-card component */}
              <Box sx={{ backgroundColor: "#fff", border: "1px solid #e2e8f0", borderLeft: "3px solid #14345c", borderRadius: 2, p: 1.25 }}>
                <Typography sx={{ color: "#0f172a", fontSize: "0.65rem", fontWeight: 600, mb: 1 }}>
                  Squad-wise Summary
                </Typography>
                <Box sx={{ display: "flex", gap: 1.5 }}>
                  {squadSummary.map((squad) => (
                    <Box key={squad.name} sx={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1 }}>
                      <Box sx={{ position: "relative", display: "inline-flex", mb: 0.5 }}>
                        <CircularProgress variant="determinate" value={100} size={32} thickness={5} sx={{ color: "#f1f5f9" }} />
                        <CircularProgress
                          variant="determinate"
                          value={squad.passRate}
                          size={32}
                          thickness={5}
                          sx={{ color: squadStatusColor(squad.passRate), position: "absolute", left: 0 }}
                        />
                        <Box sx={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <Typography sx={{ fontSize: "0.5rem", fontWeight: 700, color: "#0f172a" }}>{squad.passRate}%</Typography>
                        </Box>
                      </Box>
                      <Typography sx={{ fontSize: "0.55rem", color: "#64748b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%" }}>
                        {squad.name}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </Box>
            </Box>
          </Box>

          {/* Feature row (Enterprise Security removed) */}
          <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 3, mt: 4 }}>
            {features.map((feature) => (
              <Box key={feature.title}>
                <Box sx={{ color: "#fff", mb: 1 }}>{feature.icon}</Box>
                <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: "0.9rem", mb: 0.5 }}>
                  {feature.title}
                </Typography>
                <Typography sx={{ color: "#9fb4cc", fontSize: "0.75rem", lineHeight: 1.4 }}>
                  {feature.description}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
