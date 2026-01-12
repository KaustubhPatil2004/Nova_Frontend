import { useState } from 'react';
import {
  Box,
  Drawer,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import SidebarContent from './SidebarContent';
import { MenuItem } from './SidebarMenuItem';
import SidebarFooter from './SidebarFooter';

const compactWidth = 80;
const expandedWidth = 260;

interface SidebarProps {
  menuItems: MenuItem[];
  mobileOpen: boolean;
  onMobileToggle: () => void;
}

export default function Sidebar({ menuItems, mobileOpen, onMobileToggle }: SidebarProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [isExpanded, setIsExpanded] = useState(false);

  const handleMouseEnter = () => {
    if (!isMobile) {
      setIsExpanded(true);
    }
  };

  const handleMouseLeave = () => {
    if (!isMobile) {
      setIsExpanded(false);
    }
  };

  const currentWidth = isExpanded ? expandedWidth : compactWidth;
  const drawerContent = (
    <SidebarContent 
      menuItems={menuItems} 
      isExpanded={isExpanded}
    />
  );

  return (
    <Box
      component="nav"
      sx={{ 
        width: { md: currentWidth }, 
        flexShrink: { md: 0 },
        transition: 'width 0.2s ease-in-out',
      }}
    >
      {isMobile ? (
        // Mobile drawer (always expanded)
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={onMobileToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: expandedWidth,
              border: 'none',
              boxShadow: theme.shadows[8],
            },
          }}
        >
          <SidebarContent menuItems={menuItems} isExpanded={true} />
          <SidebarFooter isExpanded={true} />
        </Drawer>
      ) : (
        // Desktop drawer with hover expand
        <Drawer
          variant="permanent"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          sx={{
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: currentWidth,
              border: 'none',
              boxShadow: theme.shadows[2],
              backgroundColor: theme.palette.background.paper,
              transition: 'width 0.2s ease-in-out',
              overflow: 'hidden', // Hide scrollbars
              '&::-webkit-scrollbar': {
                display: 'none', // Hide webkit scrollbars
              },
              scrollbarWidth: 'none', // Hide Firefox scrollbars
            },
          }}
          open
        >
          {drawerContent}
          <SidebarFooter isExpanded={isExpanded} />
        </Drawer>
      )}
    </Box>
  );
}

export { compactWidth, expandedWidth };
export const drawerWidth = compactWidth; // Default width for layout calculations