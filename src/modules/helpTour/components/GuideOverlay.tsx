import { useEffect, type ReactNode } from 'react';
import { Box, Button, CircularProgress, Paper, Typography } from '@mui/material';
import { useGuideTour } from '../hooks/useGuideTour';
import { useGuidePositioning } from '../hooks/useGuidePositioning';
import GuidePortal from './GuidePortal';
import GuideBackdrop from './GuideBackdrop';
import GuideHighlight from './GuideHighlight';
import GuideTooltip from './GuideTooltip';

/** Centered, dimmed panel used for the resume prompt and the redirect interstitial. */
function CenteredPanel({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: (t) => t.zIndex.modal + 13,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
        backgroundColor: 'rgba(15, 23, 42, 0.72)',
        animation: 'novaGuideFade 0.2s ease',
        '@keyframes novaGuideFade': { from: { opacity: 0 }, to: { opacity: 1 } },
      }}
    >
      <Paper elevation={8} sx={{ p: 3, borderRadius: 2, width: 380, maxWidth: '92vw', textAlign: 'center' }}>
        {children}
      </Paper>
    </Box>
  );
}

/**
 * Orchestrates the active tour. Renders nothing when idle; otherwise (in a body portal) it shows one of
 * three surfaces per lifecycle phase:
 *   - resume-prompt : "Resume or Restart?" after an interrupted tour
 *   - redirecting   : brief interstitial while navigating to the tour's page
 *   - running       : backdrop + spotlight + tooltip for the current step
 * It also owns the Escape-to-close shortcut (click-outside is intentionally disabled by the backdrop).
 */
export default function GuideOverlay() {
  const {
    phase,
    activeTour,
    step,
    stepIndex,
    totalSteps,
    isFirst,
    isLast,
    next,
    prev,
    skip,
    stop,
    pendingResume,
    resumeTour,
    restartTour,
  } = useGuideTour();

  const targetId = step?.targetId ? step.targetId : undefined;
  const desired = step?.placement ?? 'auto';
  const { rect, placement } = useGuidePositioning(targetId, desired, stepIndex);

  useEffect(() => {
    if (phase !== 'running') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        stop();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, stop]);

  if (phase === 'idle') return null;

  return (
    <GuidePortal>
      {phase === 'resume-prompt' && activeTour && (
        <CenteredPanel>
          <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>
            Resume “{activeTour.title}”?
          </Typography>
          <Typography variant="body2" color="text.secondary">
            You left this tour at step {pendingResume?.currentStep}. Pick up where you left off, or start
            over from the beginning.
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', mt: 2.5 }}>
            <Button variant="outlined" onClick={restartTour} sx={{ textTransform: 'none' }}>
              Restart
            </Button>
            <Button variant="contained" onClick={resumeTour} sx={{ textTransform: 'none' }}>
              Resume
            </Button>
          </Box>
          <Button
            size="small"
            onClick={stop}
            sx={{ mt: 1.25, textTransform: 'none', color: 'text.secondary' }}
          >
            Cancel
          </Button>
        </CenteredPanel>
      )}

      {phase === 'redirecting' && activeTour && (
        <CenteredPanel>
          <CircularProgress size={28} sx={{ mb: 2 }} />
          <Typography variant="body1" sx={{ fontWeight: 600 }}>
            You'll be redirected to the right page…
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            The “{activeTour.title}” tour runs on another page. Hang tight.
          </Typography>
        </CenteredPanel>
      )}

      {phase === 'running' && step && (
        <>
          <GuideBackdrop dimmed={!rect} />
          <GuideHighlight rect={rect} />
          <GuideTooltip
            rect={rect}
            placement={placement}
            step={step}
            index={stepIndex}
            total={totalSteps}
            isFirst={isFirst}
            isLast={isLast}
            onPrev={prev}
            onNext={next}
            onSkip={skip}
          />
        </>
      )}
    </GuidePortal>
  );
}
