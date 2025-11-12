import { useState } from 'react';
import { Box, useTheme, useMediaQuery } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/layout/MainSidebar';
import MobileAppBar from '../components/layout/MobileAppBar';
import { createMenuItems } from '../config/menuConfig';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);

  // Create menu items with navigation function
  const menuItems = createMenuItems(navigate);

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
          mt: { xs: '56px', md: 0 },
          overflow: 'auto',
        }}
      >
        <Box sx={{ p: 2.5, height: '100vh', width: '100%', minWidth: 0 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}