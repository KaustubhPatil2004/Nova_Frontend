import { Box, Typography } from '@mui/material';
import { useHelpCenter } from '../context/HelpCenterContext';
import HelpVideoEmbed from './HelpVideoEmbed';

/**
 * Renders a single article: its title/description, each section (heading + body, with an optional
 * illustrative image), and an embedded video when present.
 */
export default function HelpArticleView() {
  const { content, categoryId, articleId } = useHelpCenter();
  const category = content?.categories.find((c) => c.id === categoryId);
  const article = category?.articles.find((a) => a.id === articleId);

  if (!article) {
    return (
      <Typography variant="body2" color="text.secondary">
        This article is unavailable.
      </Typography>
    );
  }

  return (
    <Box>
      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
        {article.title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {article.description}
      </Typography>

      {article.sections.map((section, i) => (
        <Box key={i} sx={{ mb: 2 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
            {section.heading}
          </Typography>
          <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
            {section.body}
          </Typography>
          {section.image ? (
            <Box
              component="img"
              src={section.image}
              alt={section.heading}
              sx={{ mt: 1, maxWidth: '100%', borderRadius: 2, border: (t) => `1px solid ${t.palette.divider}` }}
            />
          ) : null}
        </Box>
      ))}

      {article.video && <HelpVideoEmbed video={article.video} />}
    </Box>
  );
}
