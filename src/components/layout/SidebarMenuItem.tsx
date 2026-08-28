import {
  Box,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  useTheme,
  Tooltip,
} from '@mui/material';
import { useLocation } from 'react-router-dom';

export interface MenuItem {
  text: string;
  icon: React.ReactElement;
  /** Route this item navigates to — compared against the current URL to highlight it as active. */
  path?: string;
  subItems?: MenuItem[];
  shortText?: string;
  onClick?: () => void;
  divider?: boolean;
  /** Stable hook for the Setup Guide Tour engine (rendered as `data-guide-id`). */
  guideId?: string;
}

interface SidebarMenuItemProps {
  item: MenuItem;
  isSubItem?: boolean;
  isExpanded?: boolean;
}

export default function SidebarMenuItem({ item, isSubItem = false, isExpanded = false }: SidebarMenuItemProps) {
  const theme = useTheme();
  const location = useLocation();
  const isActive = !!item.path && (location.pathname === item.path || location.pathname.startsWith(`${item.path}/`));

  const handleClick = () => {
    if (item.onClick) {
      item.onClick();
    }
  };

  // Render divider if this is a divider item
  if (item.divider) {
    return (
      <Box sx={{ 
        my: 0.25, // Reduced margin
        height: isExpanded ? 'auto' : 8, // Much smaller height when collapsed
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: isExpanded ? 'auto' : 8,
      }}>
        <Box
          sx={{
            height: '1px',
            backgroundColor: theme.palette.divider,
            width: isExpanded ? '100%' : '60%', // Smaller divider when collapsed
            mx: 0.5,
            mb: isExpanded ? 0.5 : 0,
          }}
        />
        {isExpanded && (
          <Typography
            variant="caption"
            sx={{
              px: 1,
              py: 0.25,
              fontSize: '0.7rem',
              fontWeight: 600,
              color: theme.palette.primary.main,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              textAlign: 'center',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '100%',
            }}
          >
            {item.text}
          </Typography>
        )}
      </Box>
    );
  }

  const buttonContent = (
    <ListItemButton
      onClick={handleClick}
      selected={isActive}
      data-guide-id={item.guideId}
      sx={{
        minHeight: isSubItem ? 40 : 48, // Fixed consistent heights
        maxHeight: isSubItem ? 40 : 48, // Prevent expansion
        height: isSubItem ? 40 : 48, // Explicit height
        px: isSubItem ? 1.5 : 0.5,
        py: 0,
        borderRadius: 1.5,
        mx: 0.5,
        mb: 0.25, // Consistent margin between items
        flexDirection: isExpanded ? 'row' : 'column',
        justifyContent: isExpanded ? 'flex-start' : 'center',
        alignItems: 'center',
        position: 'relative', // For absolute positioning of collapsed text
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          backgroundColor: theme.palette.primary.main + '15', // 15% opacity
          transform: isSubItem ? 'translateX(4px)' : 'none',
        },
        '&:active': {
          backgroundColor: theme.palette.primary.main + '25',
        },
        '&.Mui-selected': {
          backgroundColor: theme.palette.primary.main + '1F',
        },
        '&.Mui-selected:hover': {
          backgroundColor: theme.palette.primary.main + '2A',
        },
      }}
    >
      <ListItemIcon
        sx={{
          minWidth: 'auto',
          color: isSubItem ? theme.palette.text.secondary : theme.palette.primary.main,
          mb: isExpanded ? 0 : 0.25,
          mr: isExpanded ? 1 : 0,
          transition: 'all 0.2s ease-in-out',
          '& .MuiSvgIcon-root': {
            fontSize: isSubItem ? '1rem' : '1.25rem',
          },
        }}
      >
        {item.icon}
      </ListItemIcon>
      
      <ListItemText
        primary={item.text}
        sx={{
          display: isExpanded ? 'block' : 'none',
          opacity: isExpanded ? 1 : 0,
          width: isExpanded ? 'auto' : 0,
          overflow: 'hidden',
          transition: 'all 0.2s ease-in-out',
          m: 0,
          '& .MuiListItemText-primary': {
            fontSize: isSubItem ? '0.75rem' : '0.8rem',
            fontWeight: isActive ? 700 : (isSubItem ? 400 : 500),
            color: isActive
              ? theme.palette.primary.main
              : (isSubItem ? theme.palette.text.secondary : theme.palette.text.primary),
            whiteSpace: 'nowrap',
            textAlign: isExpanded ? 'left' : 'center',
          },
        }}
      />
      
      {/* Text below icon when collapsed */}
      {!isExpanded && (
        <Typography
          variant="caption"
          sx={{
            fontSize: '0.6rem',
            fontWeight: isActive ? 700 : 500,
            color: isActive
              ? theme.palette.primary.main
              : (isSubItem ? theme.palette.text.secondary : theme.palette.text.primary),
            textAlign: 'center',
            lineHeight: 1,
            mt: 0.2,
            opacity: 0.8,
            maxWidth: '60px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            position: 'absolute',
            bottom: 4, // Position at bottom of button
          }}
        >
          {item.shortText || item.text.split(' ')[0]} {/* Show shortText or first word */}
        </Typography>
      )}
    </ListItemButton>
  );

  // Wrap with tooltip when collapsed
  if (!isExpanded && !isSubItem) {
    return (
      <Tooltip title={item.text} placement="right" arrow>
        {buttonContent}
      </Tooltip>
    );
  }

  return buttonContent;
}