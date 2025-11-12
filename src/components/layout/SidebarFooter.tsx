import { Box, Avatar, Typography, Paper, useTheme, Tooltip } from '@mui/material';

interface SidebarFooterProps {
  userName?: string;
  userRole?: string;
  avatarText?: string;
  isExpanded?: boolean;
}

export default function SidebarFooter({ 
  userName = "John Doe", 
  userRole = "Administrator", 
  avatarText = "JD",
  isExpanded = false
}: SidebarFooterProps) {
  const theme = useTheme();

  const footerContent = (
    <Box sx={{ p: 1 }}>
      <Paper
        elevation={0}
        sx={{
          p: isExpanded ? 1.5 : 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: isExpanded ? 'flex-start' : 'center',
          flexDirection: isExpanded ? 'row' : 'column',
          gap: isExpanded ? 1.5 : 0.5,
          backgroundColor: theme.palette.grey[100],
          borderRadius: 2,
          border: `1px solid ${theme.palette.divider}`,
          transition: 'all 0.2s ease-in-out',
        }}
      >
        <Avatar
          sx={{
            width: isExpanded ? 36 : 32,
            height: isExpanded ? 36 : 32,
            backgroundColor: theme.palette.primary.main,
            fontSize: '0.875rem',
            fontWeight: 600,
            transition: 'all 0.2s ease-in-out',
          }}
        >
          {avatarText}
        </Avatar>
        <Box sx={{ 
          flex: 1, 
          minWidth: 0,
          opacity: isExpanded ? 1 : 0,
          width: isExpanded ? 'auto' : 0,
          overflow: 'hidden',
          transition: 'all 0.2s ease-in-out',
        }}>
          <Typography 
            variant="body2" 
            sx={{ 
              fontWeight: 600, 
              fontSize: '0.875rem',
              lineHeight: 1.2,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}
          >
            {userName}
          </Typography>
          <Typography 
            variant="caption" 
            color="text.secondary"
            sx={{ 
              fontSize: '0.75rem',
              lineHeight: 1.2,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}
          >
            {userRole}
          </Typography>
        </Box>
        
        {/* Compact mode - show initials below avatar */}
        {!isExpanded && (
          <Typography
            variant="caption"
            sx={{
              fontSize: '0.65rem',
              fontWeight: 500,
              color: theme.palette.text.primary,
              textAlign: 'center',
              lineHeight: 1,
              opacity: 0.8,
            }}
          >
            {userName.split(' ').map(n => n[0]).join('')}
          </Typography>
        )}
      </Paper>
    </Box>
  );

  // Wrap with tooltip when collapsed
  if (!isExpanded) {
    return (
      <Tooltip title={`${userName} (${userRole})`} placement="right" arrow>
        {footerContent}
      </Tooltip>
    );
  }

  return footerContent;
}