import { Box, Typography, useTheme } from '@mui/material';
import { AutoAwesome } from '@mui/icons-material';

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
        <AutoAwesome sx={{ 
          fontSize: isExpanded ? 22 : 24, 
          mr: isExpanded ? 0.5 : 0,
          mb: isExpanded ? 0 : 0.25,
          color: theme.palette.primary.contrastText,
          transition: 'all 0.2s ease-in-out',
        }} />
        <Typography 
          variant={isExpanded ? "h6" : "caption"} 
          component="div" 
          sx={{ 
            fontWeight: 'bold',
            opacity: isExpanded ? 1 : 0,
            fontSize: isExpanded ? '1rem' : '0.6rem',
            transition: 'all 0.2s ease-in-out',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
          }}
        >
          NOVA
        </Typography>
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