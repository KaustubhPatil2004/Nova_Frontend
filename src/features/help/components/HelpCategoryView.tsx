import { Box, ButtonBase, Typography } from '@mui/material';
import ChevronRight from '@mui/icons-material/ChevronRight';
import { useHelpCenter } from '../context/HelpCenterContext';
import { renderHelpIcon } from '../utils/iconMap';

/**
 * Lists the articles inside the currently-selected category. Each row opens the article view. Shows a
 * graceful message if the category id can't be resolved (e.g. stale content).
 */
export default function HelpCategoryView() {
  const { content, categoryId, openArticle } = useHelpCenter();
  const category = content?.categories.find((c) => c.id === categoryId);

  if (!category) {
    return (
      <Typography variant="body2" color="text.secondary">
        This help section is unavailable.
      </Typography>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
        <Box sx={{ color: 'primary.main', display: 'flex' }}>
          {renderHelpIcon(category.icon, { fontSize: 'medium' })}
        </Box>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            {category.title}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {category.description}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {category.articles.map((article) => (
          <ButtonBase
            key={article.id}
            onClick={() => openArticle(category.id, article.id)}
            aria-label={article.title}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              p: 1.5,
              borderRadius: 2,
              textAlign: 'left',
              border: (t) => `1px solid ${t.palette.divider}`,
              '&:hover': { borderColor: (t) => t.palette.primary.main },
              '&:focus-visible': {
                outline: (t) => `2px solid ${t.palette.primary.main}`,
                outlineOffset: 2,
              },
            }}
          >
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {article.title}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {article.description}
              </Typography>
            </Box>
            <ChevronRight fontSize="small" sx={{ color: 'text.disabled' }} />
          </ButtonBase>
        ))}
      </Box>
    </Box>
  );
}
