import { Box, Typography, useTheme } from '@mui/material';
import NovaIconWhite from "@/assets/nova_logo_white.svg";

interface SidebarHeaderProps {
  isExpanded?: boolean;
}

export default function SidebarHeader({ isExpanded = false }: SidebarHeaderProps) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        p: isExpanded ? 2 : 1,
        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
        color: theme.palette.primary.contrastText,
        textAlign: 'center',
        transition: 'all 0.2s ease-in-out',
        minHeight: isExpanded ? 'auto' : 60,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0, // Prevent header from shrinking
      }}
    >
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: isExpanded ? 'row' : 'column',
        mb: isExpanded ? 0.5 : 0,
      }}>
        <img
          src={NovaIconWhite}
          alt="NOVA Logo"
          style={{
            width: isExpanded ? 36 : 40,
            height: isExpanded ? 36 : 40,
            marginRight: isExpanded ? 10 : 0,
            transition: 'all 0.2s ease-in-out'
          }}
        />
        {isExpanded && (
          <Typography
            variant="h6"
            component="div"
            sx={{
              fontWeight: 700,
              fontSize: '1.1rem',
              letterSpacing: 1,
              whiteSpace: 'nowrap',
            }}
          >
            NOVA
          </Typography>
        )}
      </Box>
      <Typography
        variant="caption"
        sx={{
          opacity: isExpanded ? 0.9 : 0,
          fontSize: '0.65rem',
          transition: 'opacity 0.2s ease-in-out',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
        }}
      >
        No-Code Visual Automation Platform
      </Typography>
    </Box>
  );
}