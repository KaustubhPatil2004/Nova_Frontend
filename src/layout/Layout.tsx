import { useEffect, useState } from 'react';
import { Box, useTheme, useMediaQuery } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/layout/MainSidebar';
import MobileAppBar from '../components/layout/MobileAppBar';
import { createMenuItems } from '../config/menuConfig';
// Help Center: isolated feature module. Provider holds its own state; the sidebar "Help" item opens
// it, HelpKeyboardShortcut wires the "?" shortcut, and the root lazy-loads the modal on first open.
import { HelpCenterProvider, useHelpCenter, HelpKeyboardShortcut, HelpCenterRoot } from '../features/help';
// Setup Guide Tour: isolated module. Provider owns tour state; the Help Center "Setup Guide Tour" tile
// opens the picker, and the root lazy-loads the picker + active-tour overlay on first use.
import { GuideTourProvider, GuideTourRoot } from '../modules/helpTour';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  // The Help Center provider must wrap LayoutInner so the sidebar's "Help" item (built there) can
  // call useHelpCenter().open().
  return (
    <GuideTourProvider>
      <HelpCenterProvider>
        <LayoutInner>{children}</LayoutInner>
      </HelpCenterProvider>
    </GuideTourProvider>
  );
}

function LayoutInner({ children }: LayoutProps) {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const { open: openHelp } = useHelpCenter();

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

  // Create menu items with navigation function. The last item ("Help") opens the Help Center.
  const menuItems = createMenuItems(navigate, isAdmin, openHelp);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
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

      {/* Global Help Center: "?" keyboard shortcut + lazy modal (isolated feature state). The
          visible entry point lives in the sidebar (see menuConfig.tsx). */}
      <HelpKeyboardShortcut />
      <HelpCenterRoot />

      {/* Setup Guide Tour: lazy picker dialog + active-tour overlay. Entry point is the "Setup Guide
          Tour" tile in the Help Center (see features/help/components/HelpHome.tsx). */}
      <GuideTourRoot />
    </Box>
  );
}
