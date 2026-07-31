import { Box, ButtonBase, Typography } from '@mui/material';
import OndemandVideo from '@mui/icons-material/OndemandVideo';
import QuestionAnswer from '@mui/icons-material/QuestionAnswer';
import SupportAgent from '@mui/icons-material/SupportAgent';
import Explore from '@mui/icons-material/Explore';
import { useHelpCenter } from '../context/HelpCenterContext';
import { useGuideTour } from '@/modules/helpTour';
import { useContextualHelp } from '../hooks/useContextualHelp';
import HelpCategoryCard from './HelpCategoryCard';
import ContextualHelpBanner from './ContextualHelpBanner';
import type { ReactNode } from 'react';

/** Small tile used by the bottom "Video Tutorials / FAQs / Contact Support" row. */
function BottomTile({
  icon,
  label,
  description,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <ButtonBase
      onClick={onClick}
      focusRipple
      aria-label={label}
      sx={{
        flex: '1 1 160px',
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        p: 1.5,
        borderRadius: 2,
        justifyContent: 'flex-start',
        textAlign: 'left',
        border: (t) => `1px solid ${t.palette.divider}`,
        '&:hover': { borderColor: (t) => t.palette.primary.main },
        '&:focus-visible': {
          outline: (t) => `2px solid ${t.palette.primary.main}`,
          outlineOffset: 2,
        },
      }}
    >
      <Box sx={{ color: 'primary.main', display: 'flex' }}>{icon}</Box>
      <Box>
        <Typography variant="body2" sx={{ fontWeight: 700 }}>
          {label}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {description}
        </Typography>
      </Box>
    </ButtonBase>
  );
}

/**
 * The Help Center home screen: contextual banner, the category grid, and the bottom actions row.
 * Categories come from loaded content; the card matching the current route is highlighted.
 */
export default function HelpHome() {
  const { content, openCategory, showFaq, showContact, close } = useHelpCenter();
  const { openTourList } = useGuideTour();
  const ctx = useContextualHelp();
  const categories = content?.categories ?? [];

  // Hand off to the Setup Guide Tour module: close the Help Center, then open the tour picker.
  const openGuidedTours = () => {
    close();
    openTourList();
  };

  return (
    <Box>
      <ContextualHelpBanner />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' },
          gap: 1.5,
        }}
      >
        {categories.map((category) => (
          <HelpCategoryCard
            key={category.id}
            category={category}
            highlighted={ctx?.categoryId === category.id}
            onClick={() => openCategory(category.id)}
          />
        ))}
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 2.5 }}>
        <BottomTile
          icon={<Explore />}
          label="Setup Guide Tour"
          description="Interactive walkthroughs of the app"
          onClick={openGuidedTours}
        />
        <BottomTile
          icon={<OndemandVideo />}
          label="Video Tutorials"
          description="Step-by-step video guides"
          onClick={() => openCategory('getting-started')}
        />
        <BottomTile
          icon={<QuestionAnswer />}
          label="FAQs"
          description="Frequently asked questions"
          onClick={showFaq}
        />
        <BottomTile
          icon={<SupportAgent />}
          label="Contact Support"
          description="Get help from our support team"
          onClick={showContact}
        />
      </Box>
    </Box>
  );
}
