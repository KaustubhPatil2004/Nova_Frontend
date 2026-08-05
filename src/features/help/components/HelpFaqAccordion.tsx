import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Chip,
  TextField,
  Typography,
} from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import { useMemo, useState } from 'react';
import { useHelpCenter } from '../context/HelpCenterContext';

/**
 * Searchable, category-labelled FAQ accordion. Has its own local filter box (independent of the main
 * Help search) so users can narrow FAQs without leaving the view. Each entry expands/collapses.
 */
export default function HelpFaqAccordion() {
  const { content } = useHelpCenter();
  const [filter, setFilter] = useState('');
  const faqs = content?.faqs ?? [];

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return faqs;
    return faqs.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        f.keywords.some((k) => k.toLowerCase().includes(q)),
    );
  }, [faqs, filter]);

  return (
    <Box>
      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
        Frequently Asked Questions
      </Typography>
      <TextField
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="Filter FAQs..."
        size="small"
        fullWidth
        sx={{ mb: 2 }}
        inputProps={{ 'aria-label': 'Filter FAQs' }}
      />

      {filtered.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No FAQs match “{filter}”.
        </Typography>
      ) : (
        filtered.map((faq) => (
          <Accordion key={faq.id} disableGutters elevation={0} sx={{ border: (t) => `1px solid ${t.palette.divider}`, mb: 1, borderRadius: 2, '&:before': { display: 'none' } }}>
            <AccordionSummary expandIcon={<ExpandMore />} aria-controls={`${faq.id}-content`} id={`${faq.id}-header`}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {faq.question}
                </Typography>
                <Chip label={faq.category} size="small" variant="outlined" />
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="text.secondary">
                {faq.answer}
              </Typography>
            </AccordionDetails>
          </Accordion>
        ))
      )}
    </Box>
  );
}
