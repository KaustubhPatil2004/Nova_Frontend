import { Box, Divider, useTheme } from '@mui/material';
import SidebarHeader from './SidebarHeader';
import SidebarMenu from './SidebarMenu';
import { MenuItem } from './SidebarMenuItem';

interface SidebarContentProps {
  menuItems: MenuItem[];
  isExpanded?: boolean;
}

export default function SidebarContent({ menuItems, isExpanded = false }: SidebarContentProps) {
  const theme = useTheme();

  return (
    <Box 
      sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        height: '100vh',
        backgroundColor: theme.palette.background.paper,
        transition: 'all 0.2s ease-in-out',
        overflow: 'hidden', // Prevent scrollbars
      }}
    >
      <SidebarHeader isExpanded={isExpanded} />
      
      <Divider sx={{ 
        borderColor: theme.palette.divider,
        opacity: isExpanded ? 1 : 0.5,
        transition: 'opacity 0.2s ease-in-out',
        flexShrink: 0, // Prevent divider from shrinking
      }} />
      
      <SidebarMenu items={menuItems} isExpanded={isExpanded} />
      
      <Divider sx={{ 
        borderColor: theme.palette.divider,
        opacity: isExpanded ? 1 : 0.5,
        transition: 'opacity 0.2s ease-in-out',
        flexShrink: 0, // Prevent divider from shrinking
      }} />
      
      {/* <SidebarFooter isExpanded={isExpanded} /> */}
    </Box>
  );
}