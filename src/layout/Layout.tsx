import { useEffect, useState } from 'react';
import { Box, useTheme, useMediaQuery } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/layout/MainSidebar';
import MobileAppBar from '../components/layout/MobileAppBar';
import { createMenuItems } from '../config/menuConfig';
// Help Center: isolated feature module. Provider holds its own state; the launcher is the top-right
// "?" button; the root lazy-loads the modal on first open. None of this affects existing layout/pages.
import { HelpCenterProvider, HelpLauncher, HelpCenterRoot } from '../features/help';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Role comes from the auth cookie's JWT, same as the Dashboard. Presentation only — the
  // admin-only page and its API both enforce the role independently.
  useEffect(() => {
    const token = document.cookie
      .split('; ')
      .find((row) => row.startsWith('Authorization='))
      ?.split('Authorization=')[1];
    if (!token) return;
    try {
      const parsed = JSON.parse(atob(token.split('.')[1]));
      setIsAdmin(parsed?.role?.toUpperCase() === 'ADMIN');
    } catch {
      setIsAdmin(false);
    }
  }, []);

  // Create menu items with navigation function
  const menuItems = createMenuItems(navigate, isAdmin);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <HelpCenterProvider>
      <Box sx={{ display: 'flex', minHeight: '100vh', width: '100vw' }}>
        {/* Mobile AppBar */}
        {isMobile && <MobileAppBar onMenuToggle={handleDrawerToggle} />}

        {/* Sidebar */}
        <Sidebar
          menuItems={menuItems}
          mobileOpen={mobileOpen}
          onMobileToggle={handleDrawerToggle}
        />

        {/* Main Content */}
        <Box
          component="main"
          sx={{
            flex: '1 1 0',
            width: 0, // This forces the flex item to take remaining space
            minHeight: '100vh',
            backgroundColor: theme.palette.grey[50],
            overflow: 'auto',
          }}
        >
          <Box sx={{ p: 0.5, height: '100vh', width: '100%', minWidth: 0 }}>
            {children}
          </Box>
        </Box>

        {/* Global Help Center: top-right launcher + lazy modal (isolated feature state). */}
        <HelpLauncher />
        <HelpCenterRoot />
      </Box>
    </HelpCenterProvider>
  );
}