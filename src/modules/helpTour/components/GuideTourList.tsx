import {
  Box,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material';
import Close from '@mui/icons-material/Close';
import { renderHelpIcon } from '@/features/help/utils/iconMap';
import { useGuideTour } from '../hooks/useGuideTour';

/**
 * The tour picker: a small dialog listing every published tour (title, description, duration). Reached
 * from the Help Center's "Setup Guide Tour" tile. Selecting a tour hands off to the provider, which
 * closes this dialog and starts the walkthrough (redirecting to the tour's page first if needed).
 */
export default function GuideTourList() {
  const { isListOpen, closeTourList, tours, toursStatus, startTour } = useGuideTour();

  return (
    <Dialog open={isListOpen} onClose={closeTourList} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Setup Guide Tours
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Short, interactive walkthroughs of NOVA
          </Typography>
        </Box>
        <IconButton onClick={closeTourList} aria-label="Close guide tours" edge="end">
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {toursStatus === 'loading' && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={28} />
          </Box>
        )}

        {toursStatus === 'error' && (
          <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
            Couldn't load the guided tours. Please try again later.
          </Typography>
        )}

        {toursStatus === 'ready' && tours.length === 0 && (
          <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
            No guided tours are available yet.
          </Typography>
        )}

        {toursStatus === 'ready' && tours.length > 0 && (
          <List disablePadding>
            {tours.map((tour) => (
              <ListItemButton
                key={tour.slug}
                onClick={() => startTour(tour.slug)}
                sx={{
                  borderRadius: 1.5,
                  mb: 0.5,
                  border: (t) => `1px solid ${t.palette.divider}`,
                  '&:hover': { borderColor: 'primary.main' },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40, color: 'primary.main' }}>
                  {renderHelpIcon(tour.icon)}
                </ListItemIcon>
                <ListItemText
                  primary={tour.title}
                  secondary={tour.description}
                  primaryTypographyProps={{ fontWeight: 600, variant: 'body2' }}
                  secondaryTypographyProps={{ variant: 'caption' }}
                />
                <Chip label={tour.estimatedDuration} size="small" sx={{ ml: 1 }} />
              </ListItemButton>
            ))}
          </List>
        )}
      </DialogContent>
    </Dialog>
  );
}
