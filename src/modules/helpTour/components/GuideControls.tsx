import { Box, Button } from '@mui/material';

interface GuideControlsProps {
  isFirst: boolean;
  isLast: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSkip: () => void;
  /** Per-step overrides from the tour JSON. */
  nextText?: string;
  prevText?: string;
}

/**
 * Navigation row: Skip (left) and Back / Next|Finish (right). The primary button always calls `onNext`
 * — the provider turns "Next" on the last step into "Finish" — and its label reflects that unless the
 * step supplies its own `nextButtonText`.
 */
export default function GuideControls({
  isFirst,
  isLast,
  onPrev,
  onNext,
  onSkip,
  nextText,
  prevText,
}: GuideControlsProps) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mt: 2 }}>
      <Button
        size="small"
        onClick={onSkip}
        color="inherit"
        sx={{ textTransform: 'none', color: 'text.secondary' }}
      >
        Skip
      </Button>

      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button
          size="small"
          variant="outlined"
          onClick={onPrev}
          disabled={isFirst}
          sx={{ textTransform: 'none' }}
        >
          {prevText ?? 'Back'}
        </Button>
        <Button size="small" variant="contained" onClick={onNext} sx={{ textTransform: 'none' }}>
          {nextText ?? (isLast ? 'Finish' : 'Next')}
        </Button>
      </Box>
    </Box>
  );
}
