import { Box, Chip, Typography } from '@mui/material';
import { useHelpCenter } from '../context/HelpCenterContext';
import type { HelpSearchResult } from '../types/help.types';
import { useEffect, useRef, useState } from 'react';

/**
 * Renders ranked search hits with full keyboard navigation:
 *  - ArrowDown / ArrowUp move a roving focus through results
 *  - Enter opens the focused result
 *  - Tab still works natively (each row is a real button)
 *
 * Selecting a hit routes to the right in-modal view: category, article (with its parent category), or
 * the FAQ list.
 */
const TYPE_LABEL: Record<HelpSearchResult['type'], string> = {
  category: 'Category',
  article: 'Article',
  faq: 'FAQ',
};

export default function HelpSearchResults() {
  const { searchResults, searchText, openCategory, openArticle, showFaq } = useHelpCenter();
  const [focusIndex, setFocusIndex] = useState(0);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    setFocusIndex(0);
  }, [searchText]);

  const openResult = (result: HelpSearchResult) => {
    if (result.type === 'category') openCategory(result.id);
    else if (result.type === 'article') openArticle(result.categoryId, result.id);
    else showFaq();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = Math.min(focusIndex + 1, searchResults.length - 1);
      setFocusIndex(next);
      itemRefs.current[next]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = Math.max(focusIndex - 1, 0);
      setFocusIndex(prev);
      itemRefs.current[prev]?.focus();
    }
  };

  if (searchResults.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
        No results for “{searchText}”. Try another term.
      </Typography>
    );
  }

  return (
    <Box role="listbox" aria-label="Search results" onKeyDown={onKeyDown}>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
        {searchResults.length} result{searchResults.length === 1 ? '' : 's'}
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {searchResults.map((result, i) => (
          <Box
            key={`${result.type}-${result.id}`}
            component="button"
            role="option"
            aria-selected={i === focusIndex}
            ref={(el: HTMLButtonElement | null) => {
              itemRefs.current[i] = el;
            }}
            tabIndex={i === focusIndex ? 0 : -1}
            onClick={() => openResult(result)}
            onFocus={() => setFocusIndex(i)}
            sx={{
              cursor: 'pointer',
              textAlign: 'left',
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              p: 1.5,
              borderRadius: 2,
              background: 'transparent',
              border: (t) => `1px solid ${t.palette.divider}`,
              font: 'inherit',
              '&:hover': { borderColor: (t) => t.palette.primary.main },
              '&:focus-visible': {
                outline: (t) => `2px solid ${t.palette.primary.main}`,
                outlineOffset: 2,
              },
            }}
          >
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {result.title}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  display: '-webkit-box',
                  WebkitLineClamp: 1,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {result.description}
              </Typography>
            </Box>
            <Chip label={TYPE_LABEL[result.type]} size="small" variant="outlined" />
          </Box>
        ))}
      </Box>
    </Box>
  );
}
