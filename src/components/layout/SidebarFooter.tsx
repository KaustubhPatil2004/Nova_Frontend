import { Box, Avatar, Typography, Paper, useTheme, Tooltip, IconButton } from '@mui/material';
import { Logout } from '@mui/icons-material';
import { useEffect, useState } from 'react';

interface SidebarFooterProps {
  isExpanded?: boolean;
}

export default function SidebarFooter({
  isExpanded = false
}: SidebarFooterProps) {
  const theme = useTheme();
  const [userDetails, setUserDetails] = useState<{ name: string; team: string }>({ name: '', team: '' });

  useEffect(() => {
    const cookies = document.cookie.split('; ').find(row => row.startsWith('Authorization='));
    if (cookies) {
      const token = cookies.split('=')[1];
      // Decode token payload
      const payloadBase64 = token.split('.')[1];
      const payloadJson = atob(payloadBase64);
      const payload = JSON.parse(payloadJson);
      setUserDetails({
        name: payload.username || '',
        team: (payload.activeTeam && payload.activeSquad) ? `${payload.activeTeam}, ${payload.activeSquad}` : '',
      });
    }

  }, []);

  const handleLogout = () => {
    document.cookie = 'Authorization=; path=/; max-age=0';
    window.location.href = '/login';
  };

  const footerContent = (
    <Box sx={{ p: 1 }}>
      <Paper
        elevation={0}
        sx={{
          p: isExpanded ? 1.5 : 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: isExpanded ? 'flex-start' : 'center',
          flexDirection: isExpanded ? 'row' : 'row',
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
            ml: isExpanded ? 0 : 1,
          }}
        >
          {userDetails.name ? userDetails.name.charAt(0).toUpperCase() : ''}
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
            {userDetails.name}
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
            {userDetails.team}
          </Typography>
        </Box>

        {/* Logout Button */}
        {userDetails.name && (
          <Tooltip title="Logout" placement="top" arrow>
            <IconButton
              size="small"
              onClick={handleLogout}
              sx={{
                opacity: isExpanded ? 1 : 0,
                width: isExpanded ? 'auto' : 0,
                minWidth: isExpanded ? 'auto' : 0,
                p: isExpanded ? 0.75 : 0,
                overflow: 'hidden',
                transition: 'all 0.2s ease-in-out',
                color: theme.palette.text.secondary,
                '&:hover': {
                  color: theme.palette.error.main,
                  backgroundColor: theme.palette.error.light + '20',
                },
              }}
            >
              <Logout fontSize="small" />
            </IconButton>
          </Tooltip>
        )
        }
      </Paper>
    </Box>
  );

  if (!isExpanded) {
    return (
      <Tooltip
        title={
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{userDetails.name}</Typography>
            <Typography variant="caption" sx={{ display: 'block', mb: 0.5 }}>{userDetails.team}</Typography>
            <Typography
              variant="caption"
              sx={{
                cursor: 'pointer',
                color: 'error.light',
                '&:hover': { textDecoration: 'underline' }
              }}
              onClick={handleLogout}
            >
              Click to logout
            </Typography>
          </Box>
        }
        placement="right"
        arrow
      >
        <Box onClick={handleLogout} sx={{ cursor: 'pointer' }}>
          {footerContent}
        </Box>
      </Tooltip>
    );
  }

  return footerContent;
}