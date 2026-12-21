import { ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import NovaIconTransparent from "@/assets/nova_logo_transparent.svg";

interface AuthCardLayoutProps {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
}

/** Centered card with the NOVA logo lockup — same look as the login form. */
export default function AuthCardLayout({ title, subtitle, children }: AuthCardLayoutProps) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100vw",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 3,
        background: "linear-gradient(160deg, #f4f6f9 0%, #e8eef6 100%)",
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 420,
          background: "#fff",
          borderRadius: 3,
          boxShadow: "0 10px 40px rgba(15, 39, 68, 0.12)",
          px: { xs: 3, sm: 5 },
          py: 5,
        }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mb: 3 }}>
          <img src={NovaIconTransparent} alt="NOVA Logo" style={{ width: 48, height: 48 }} />
          <Typography
            sx={{
              fontWeight: 800,
              letterSpacing: 3,
              color: "#0f172a",
              fontFamily: "'Inter', 'Roboto', sans-serif",
              fontSize: "1.5rem",
              mt: 1,
            }}
          >
            NOVA
          </Typography>
          <Typography sx={{ fontSize: "0.65rem", letterSpacing: 2, color: "#005DAC", fontWeight: 600, mt: 0.5 }}>
            NO-CODE VISUAL AUTOMATION
          </Typography>
        </Box>

        <Typography sx={{ fontWeight: 700, fontSize: "1.35rem", color: "#0f172a", textAlign: "center" }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography component="div" sx={{ color: "#64748b", textAlign: "center", mt: 0.5, mb: 3, fontSize: "0.9rem" }}>
            {subtitle}
          </Typography>
        )}

        {children}
      </Box>
    </Box>
  );
}
