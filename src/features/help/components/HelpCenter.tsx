import {
  Box,
  CircularProgress,
  Dialog,
  DialogContent,
  Grow,
  Typography,
} from '@mui/material';
import { forwardRef, useId, type Ref } from 'react';
import type { TransitionProps } from '@mui/material/transitions';
import { useHelpCenter } from '../context/HelpCenterContext';
import HelpHeader from './HelpHeader';
import HelpSearchBar from './HelpSearchBar';
import HelpHome from './HelpHome';
import HelpCategoryView from './HelpCategoryView';
import HelpArticleView from './HelpArticleView';
import HelpSearchResults from './HelpSearchResults';
import HelpFaqAccordion from './HelpFaqAccordion';
import HelpContactSupport from './HelpContactSupport';

/**
 * The Help Center modal itself — the heavy component, loaded lazily (see HelpCenterRoot) so it never
 * ships in the initial bundle.
 *
 * Built on MUI's <Dialog>, which gives us — for free and consistent with the app's other modals —
 * a dimmed backdrop, Escape-to-close, click-outside-to-close, focus trapping, focus restoration to
 * the launcher on close, and role="dialog". We add: a blurred backdrop, a Grow (fade + scale)
 * transition for open/close, and aria-labelledby wiring.
 */

// Grow = scale + fade; satisfies the "fade + scale open / reverse on close" animation requirement
// using MUI's built-in transitions (no extra animation dependency).
const GrowTransition = forwardRef(function GrowTransition(
  props: TransitionProps & { children: React.ReactElement },
  ref: Ref<unknown>,
) {
  return <Grow ref={ref} {...props} timeout={{ enter: 220, exit: 160 }} />;
});

function HelpBody() {
  const { view, isLoading, loadError, content } = useHelpCenter();

  if (isLoading && !content) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (loadError && !content) {
    return (
      <Typography variant="body2" color="error" sx={{ py: 4, textAlign: 'center' }}>
        Couldn’t load help content. Please try again later.
      </Typography>
    );
  }

  switch (view) {
    case 'search':
      return <HelpSearchResults />;
    case 'category':
      return <HelpCategoryView />;
    case 'article':
      return <HelpArticleView />;
    case 'faq':
      return <HelpFaqAccordion />;
    case 'contact':
      return <HelpContactSupport />;
    case 'home':
    default:
      return <HelpHome />;
  }
}

export default function HelpCenter() {
  const { isOpen, close } = useHelpCenter();
  const titleId = useId();

  return (
    <Dialog
      open={isOpen}
      onClose={close}
      maxWidth="md"
      fullWidth
      scroll="paper"
      slots={{ transition: GrowTransition }}
      aria-labelledby={titleId}
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
            // Cap height so long content scrolls inside the dialog instead of the page.
            maxHeight: '85vh',
          },
        },
        backdrop: {
          sx: {
            backdropFilter: 'blur(4px)',
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
          },
        },
      }}
    >
      <HelpHeader titleId={titleId} />

      <Box sx={{ px: 3, pt: 2 }}>
        <HelpSearchBar />
      </Box>

      <DialogContent sx={{ pt: 2 }}>
        <HelpBody />
      </DialogContent>
    </Dialog>
  );
}
