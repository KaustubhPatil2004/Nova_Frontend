import { useLayoutEffect, useRef, useState } from 'react';
import { Box, Paper, Typography } from '@mui/material';
import type { GuideStep, Rect, ResolvedPlacement } from '../types/guide';
import { TOOLTIP_GAP } from '../hooks/useGuidePositioning';
import GuideArrow from './GuideArrow';
import GuideProgress from './GuideProgress';
import GuideControls from './GuideControls';

const TOOLTIP_WIDTH = 340;
/** Keep the card this far from the viewport edge when clamping. */
const VIEWPORT_MARGIN = 12;

interface GuideTooltipProps {
  rect: Rect | null;
  placement: ResolvedPlacement;
  step: GuideStep;
  index: number;
  total: number;
  isFirst: boolean;
  isLast: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSkip: () => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Turn a target rect + chosen side + measured card size into a clamped viewport position. */
function computeCoords(
  rect: Rect | null,
  placement: ResolvedPlacement,
  size: { w: number; h: number },
): { top: number; left: number } {
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  if (!rect || placement === 'center') {
    return { top: (vh - size.h) / 2, left: (vw - size.w) / 2 };
  }

  let top = 0;
  let left = 0;
  switch (placement) {
    case 'bottom':
      top = rect.top + rect.height + TOOLTIP_GAP;
      left = rect.left + rect.width / 2 - size.w / 2;
      break;
    case 'top':
      top = rect.top - size.h - TOOLTIP_GAP;
      left = rect.left + rect.width / 2 - size.w / 2;
      break;
    case 'right':
      left = rect.left + rect.width + TOOLTIP_GAP;
      top = rect.top + rect.height / 2 - size.h / 2;
      break;
    case 'left':
      left = rect.left - size.w - TOOLTIP_GAP;
      top = rect.top + rect.height / 2 - size.h / 2;
      break;
  }

  return {
    top: clamp(top, VIEWPORT_MARGIN, vh - size.h - VIEWPORT_MARGIN),
    left: clamp(left, VIEWPORT_MARGIN, vw - size.w - VIEWPORT_MARGIN),
  };
}

/**
 * The floating explainer card: title, optional image, description, progress, and controls. It measures
 * itself so it can be positioned precisely on the resolved side of the target and clamped inside the
 * viewport. Focus lands here on mount for keyboard users; it reads as a dialog to assistive tech.
 */
export default function GuideTooltip({
  rect,
  placement,
  step,
  index,
  total,
  isFirst,
  isLast,
  onPrev,
  onNext,
  onSkip,
}: GuideTooltipProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: TOOLTIP_WIDTH, h: 210 });

  // Measure after render so positioning uses the card's real height (varies with copy length).
  useLayoutEffect(() => {
    if (ref.current) {
      const r = ref.current.getBoundingClientRect();
      setSize({ w: r.width, h: r.height });
    }
  }, [step, rect, placement]);

  const coords = computeCoords(rect, placement, size);

  return (
    <Paper
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={step.title}
      elevation={8}
      tabIndex={-1}
      sx={{
        position: 'fixed',
        top: coords.top,
        left: coords.left,
        width: TOOLTIP_WIDTH,
        maxWidth: '92vw',
        p: 2,
        borderRadius: 2,
        zIndex: (t) => t.zIndex.modal + 12,
        transition: 'top 0.22s ease, left 0.22s ease',
        animation: 'novaGuideTip 0.22s ease',
        '@keyframes novaGuideTip': {
          from: { opacity: 0, transform: 'scale(0.97)' },
          to: { opacity: 1, transform: 'scale(1)' },
        },
      }}
    >
      <GuideArrow placement={placement} />

      <Typography variant="subtitle1" sx={{ fontWeight: 700, pr: 1 }}>
        {step.title}
      </Typography>

      {step.image && (
        <Box
          component="img"
          src={step.image}
          alt=""
          sx={{ display: 'block', width: '100%', borderRadius: 1, my: 1 }}
        />
      )}

      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
        {step.description}
      </Typography>

      <Box sx={{ mt: 1.75 }}>
        <GuideProgress current={index + 1} total={total} />
      </Box>

      <GuideControls
        isFirst={isFirst}
        isLast={isLast}
        onPrev={onPrev}
        onNext={onNext}
        onSkip={onSkip}
        nextText={step.nextButtonText}
        prevText={step.previousButtonText}
      />
    </Paper>
  );
}
