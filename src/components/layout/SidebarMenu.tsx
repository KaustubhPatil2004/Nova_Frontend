import { Box } from '@mui/material';
import SidebarMenuItem, { MenuItem } from './SidebarMenuItem';

interface SidebarMenuProps {
  items: MenuItem[];
  isExpanded?: boolean;
}

export default function SidebarMenu({ items, isExpanded = false }: SidebarMenuProps) {
  const renderMenuItems = (menuItems: MenuItem[], isSubItems = false) => {
    const result: React.ReactNode[] = [];
    
    menuItems.forEach((item, index) => {
      // Add the main item (divider or regular item)
      result.push(
        <SidebarMenuItem 
          key={`${item.text}-${index}`} 
          item={item} 
          isSubItem={isSubItems}
          isExpanded={isExpanded}
        />
      );
      
      // Add sub-items if they exist and we're expanded
      if (item.subItems && item.subItems.length > 0 && isExpanded) {
        item.subItems.forEach((subItem, subIndex) => {
          result.push(
            <SidebarMenuItem 
              key={`${item.text}-${subItem.text}-${subIndex}`} 
              item={subItem} 
              isSubItem={true}
              isExpanded={isExpanded}
            />
          );
        });
      }
    });
    
    return result;
  };

  return (
    <Box 
      sx={{ 
        flex: 1, 
        overflowY: isExpanded ? 'auto' : 'hidden', // Enable vertical scrolling when expanded
        overflowX: 'hidden', // Always hide horizontal scrollbar
        py: 0.5,
        px: 0,
        transition: 'all 0.2s ease-in-out',
        display: 'flex',
        flexDirection: 'column',
        gap: 0, // Remove gap to control spacing individually
        minHeight: 0, // Allow flex shrinking
        maxHeight: '100%', // Ensure it doesn't exceed parent
        // Custom scrollbar styling for expanded state
        '&::-webkit-scrollbar': {
          width: isExpanded ? '4px' : '0px',
        },
        '&::-webkit-scrollbar-track': {
          background: 'transparent',
        },
        '&::-webkit-scrollbar-thumb': {
          background: 'rgba(0,0,0,0.2)',
          borderRadius: '2px',
        },
        '&::-webkit-scrollbar-thumb:hover': {
          background: 'rgba(0,0,0,0.3)',
        },
        // Firefox scrollbar styling
        scrollbarWidth: isExpanded ? 'thin' : 'none',
        scrollbarColor: isExpanded ? 'rgba(0,0,0,0.2) transparent' : 'transparent',
      }}
    >
      {renderMenuItems(items)}
    </Box>
  );
}