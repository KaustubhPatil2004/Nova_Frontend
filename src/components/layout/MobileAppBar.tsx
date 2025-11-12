import { AppBar, Toolbar, IconButton, Typography } from '@mui/material';
import { Menu as MenuIcon } from '@mui/icons-material';

interface MobileAppBarProps {
  onMenuToggle: () => void;
}

export default function MobileAppBar({ onMenuToggle }: MobileAppBarProps) {
  return (
    <AppBar
      position="fixed"
      sx={{
        width: '100%',
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar sx={{ minHeight: '56px !important' }}>
        <IconButton
          color="inherit"
          aria-label="open drawer"
          edge="start"
          onClick={onMenuToggle}
          sx={{ mr: 2 }}
        >
          <MenuIcon />
        </IconButton>
        <Typography variant="h6" noWrap component="div" sx={{ fontSize: '1.125rem' }}>
          ACCELQ
        </Typography>
      </Toolbar>
    </AppBar>
  );
}