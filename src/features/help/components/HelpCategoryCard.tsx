import { Box, ButtonBase, Typography } from '@mui/material';
import ChevronRight from '@mui/icons-material/ChevronRight';
import type { HelpCategory } from '../types/help.types';
import { renderHelpIcon } from '../utils/iconMap';

/**
 * A single category card on the Help home grid. `highlighted` visually marks the category that maps
 * to the user's current page (contextual help). Fully keyboard-focusable via ButtonBase.
 */
interface Props {
  category: HelpCategory;
  highlighted?: boolean;
  onClick: () => void;
}

export default function HelpCategoryCard({ category, highlighted, onClick }: Props) {
  return (
    <ButtonBase
      onClick={onClick}
      focusRipple
      aria-label={`${category.title}. ${category.description}`}
      sx={{
        display: 'block',
        textAlign: 'left',
        width: '100%',
        height: '100%',
        p: 2,
        borderRadius: 2,
        border: (t) =>
          `1px solid ${highlighted ? t.palette.primary.main : t.palette.divider}`,
        backgroundColor: (t) =>
          highlighted ? `${t.palette.primary.main}0F` : t.palette.background.paper,
        transition: 'all 0.15s ease',
        '&:hover': {
          borderColor: (t) => t.palette.primary.main,
          boxShadow: (t) => `0 4px 14px ${t.palette.primary.main}22`,
          transform: 'translateY(-2px)',
        },
        '&:focus-visible': {
          outline: (t) => `2px solid ${t.palette.primary.main}`,
          outlineOffset: 2,
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
        <Box sx={{ color: 'primary.main', display: 'flex' }}>
          {renderHelpIcon(category.icon, { fontSize: 'medium' })}
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            {category.title}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
            {category.description}
          </Typography>
        </Box>
        <ChevronRight fontSize="small" sx={{ color: 'text.disabled' }} />
      </Box>
    </ButtonBase>
  );
}
