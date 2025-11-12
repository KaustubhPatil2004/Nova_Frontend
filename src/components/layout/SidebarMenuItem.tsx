import {
  Box,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  useTheme,
  Tooltip,
} from '@mui/material';

export interface MenuItem {
  text: string;
  icon: React.ReactElement;
  subItems?: MenuItem[];
  shortText?: string;
  onClick?: () => void;
  divider?: boolean;
}

interface SidebarMenuItemProps {
  item: MenuItem;
  isSubItem?: boolean;
  isExpanded?: boolean;
}

export default function SidebarMenuItem({ item, isSubItem = false, isExpanded = false }: SidebarMenuItemProps) {
  const theme = useTheme();

  const handleClick = () => {
    if (item.onClick) {
      item.onClick();
    }
  };

  // Render divider if this is a divider item
  if (item.divider) {
    return (
      <Box sx={{ my: 1 }}>
        <Box
          sx={{
            height: '1px',
            backgroundColor: theme.palette.divider,
            mx: 0.5,
            mb: 0.5,
          }}
        />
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
            opacity: isExpanded ? 1 : 0,
            transition: 'opacity 0.2s ease-in-out',
            textAlign: 'center',
          }}
        >
          {item.text}
        </Typography>
      </Box>
    );
  }

  const buttonContent = (
    <ListItemButton
      onClick={handleClick}
      sx={{
        minHeight: isSubItem ? 35 : 45,
        px: isSubItem ? 1.5 : 0.5,
        py: 0,
        borderRadius: 1.5,
        mx: 0.5,
        mb: 0.1,
        flexDirection: isExpanded ? 'row' : 'column',
        justifyContent: isExpanded ? 'flex-start' : 'center',
        alignItems: 'center',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          backgroundColor: theme.palette.primary.main + '15', // 15% opacity
          transform: isSubItem ? 'translateX(4px)' : 'none',
        },
        '&:active': {
          backgroundColor: theme.palette.primary.main + '25',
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
            fontWeight: isSubItem ? 400 : 500,
            color: isSubItem ? theme.palette.text.secondary : theme.palette.text.primary,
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
            fontWeight: 500,
            color: isSubItem ? theme.palette.text.secondary : theme.palette.text.primary,
            textAlign: 'center',
            lineHeight: 1,
            mt: 0.25,
            opacity: 0.8,
            maxWidth: '60px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {item.shortText} {/* Show first word only */}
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