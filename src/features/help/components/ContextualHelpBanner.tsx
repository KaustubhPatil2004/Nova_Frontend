import { Box, Button, Chip, Typography } from '@mui/material';
import { useHelpCenter } from '../context/HelpCenterContext';
import { useContextualHelp } from '../hooks/useContextualHelp';

/**
 * "You are currently on X" banner shown on the Help home screen when the current app route maps to a
 * help category. Offers quick links straight into that category. Renders nothing on routes with no
 * mapped help (e.g. login).
 */
export default function ContextualHelpBanner() {
  const ctx = useContextualHelp();
  const { content, openCategory } = useHelpCenter();

  if (!ctx) return null;
  const category = content?.categories.find((c) => c.id === ctx.categoryId);

  return (
    <Box
      role="note"
      sx={{
        p: 2,
        mb: 2,
        borderRadius: 2,
        border: (t) => `1px solid ${t.palette.primary.main}33`,
        backgroundColor: (t) => `${t.palette.primary.main}0F`,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 1.5,
      }}
    >
      <Chip label="Current page" color="primary" size="small" sx={{ fontWeight: 600 }} />
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        You are currently on {ctx.pageLabel}
      </Typography>
      <Box sx={{ flex: 1 }} />
      {category && (
        <Button size="small" variant="outlined" onClick={() => openCategory(category.id)}>
          {category.title} help
        </Button>
      )}
      {category?.articles.slice(0, 2).map((a) => (
        <Button
          key={a.id}
          size="small"
          onClick={() => openCategory(category.id)}
          sx={{ textTransform: 'none' }}
        >
          {a.title}
        </Button>
      ))}
    </Box>
  );
}
