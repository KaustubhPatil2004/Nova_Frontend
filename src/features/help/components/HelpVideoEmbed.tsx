import { Box, Typography } from '@mui/material';
import type { HelpVideo } from '../types/help.types';

/**
 * Renders an embedded YouTube video for an article. Converts a standard watch URL into an embeddable
 * one; the iframe is sandboxed to the youtube-nocookie domain. Purely presentational.
 */
function toEmbedUrl(url: string): string {
  const match = url.match(/[?&]v=([^&]+)/) ?? url.match(/youtu\.be\/([^?]+)/);
  const id = match?.[1];
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : url;
}

export default function HelpVideoEmbed({ video }: { video: HelpVideo }) {
  return (
    <Box sx={{ mt: 2 }}>
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          pt: '56.25%', // 16:9
          borderRadius: 2,
          overflow: 'hidden',
          border: (t) => `1px solid ${t.palette.divider}`,
        }}
      >
        <Box
          component="iframe"
          src={toEmbedUrl(video.youtubeUrl)}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
        />
      </Box>
      <Typography variant="subtitle2" sx={{ mt: 1, fontWeight: 700 }}>
        {video.title}{' '}
        <Typography component="span" variant="caption" color="text.secondary">
          ({video.duration})
        </Typography>
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {video.description}
      </Typography>
    </Box>
  );
}
