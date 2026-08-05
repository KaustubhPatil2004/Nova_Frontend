import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type {
  GuideProgressRecord,
  GuideStep,
  GuideTour,
  GuideTourSummary,
} from '../types/guide';
import { fetchTour, fetchTours, logEvent, saveProgress } from '../services/guide.service';
import { clearProgress, getProgress, setProgress } from '../services/guideStorage';

/**
 * Single source of truth for the Setup Guide Tour feature.
 *
 * Owns: the tour list + its picker dialog, the active tour and current step, the lifecycle phase, and
 * cross-cutting side effects (router redirect to the tour's page, localStorage + backend persistence,
 * analytics events). Components stay presentational and read everything from here via `useGuideTour`.
 * It never touches app-global state — only the router, which it must to satisfy "redirect to page".
 */

export type GuidePhase = 'idle' | 'resume-prompt' | 'redirecting' | 'running';
export type ToursStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface GuideTourContextValue {
  // list + picker
  tours: GuideTourSummary[];
  toursStatus: ToursStatus;
  isListOpen: boolean;
  openTourList: () => void;
  closeTourList: () => void;

  // lifecycle
  startTour: (slug: string) => void;
  next: () => void;
  prev: () => void;
  skip: () => void;
  finish: () => void;
  stop: () => void;
  resumeTour: () => void;
  restartTour: () => void;

  // active state (derived)
  phase: GuidePhase;
  activeTour: GuideTour | null;
  step: GuideStep | null;
  stepIndex: number;
  totalSteps: number;
  isFirst: boolean;
  isLast: boolean;
  pendingResume: GuideProgressRecord | null;
}

const GuideTourContext = createContext<GuideTourContextValue | null>(null);

/** Route the given step should run on: per-step override, else the tour's page. */
function pageForStep(tour: GuideTour, index: number): string {
  return tour.steps[index]?.page ?? tour.page;
}

/** Safety net so a tour never gets stuck in `redirecting` if navigation lands unexpectedly. */
const REDIRECT_FALLBACK_MS = 1500;

export function GuideTourProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();

  // Latest pathname available to event handlers without re-creating callbacks each render.
  const pathnameRef = useRef(location.pathname);
  pathnameRef.current = location.pathname;

  const [tours, setTours] = useState<GuideTourSummary[]>([]);
  const [toursStatus, setToursStatus] = useState<ToursStatus>('idle');
  const [isListOpen, setIsListOpen] = useState(false);

  const [activeTour, setActiveTour] = useState<GuideTour | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [phase, setPhase] = useState<GuidePhase>('idle');
  const [pendingResume, setPendingResume] = useState<GuideProgressRecord | null>(null);

  const tourStartedAtRef = useRef(0);

  /* ----------------------------- list + picker ----------------------------- */

  const loadTours = useCallback(async () => {
    setToursStatus('loading');
    try {
      setTours(await fetchTours());
      setToursStatus('ready');
    } catch {
      setToursStatus('error');
    }
  }, []);

  const openTourList = useCallback(() => {
    setIsListOpen(true);
    if (toursStatus === 'idle' || toursStatus === 'error') void loadTours();
  }, [toursStatus, loadTours]);

  const closeTourList = useCallback(() => setIsListOpen(false), []);

  /* ------------------------------ persistence ------------------------------ */

  const persist = useCallback(
    (tour: GuideTour, stepNumber: number, status: GuideProgressRecord['status']) => {
      setProgress(tour.slug, stepNumber, status);
      void saveProgress({ slug: tour.slug, currentStep: stepNumber, status });
    },
    [],
  );

  /* ------------------------------- lifecycle ------------------------------- */

  const beginTour = useCallback(
    (tour: GuideTour, index: number) => {
      setActiveTour(tour);
      setStepIndex(index);
      setPendingResume(null);
      tourStartedAtRef.current = Date.now();
      void logEvent({ slug: tour.slug, type: 'tour_started', stepNumber: tour.steps[index]?.stepNumber });
      persist(tour, tour.steps[index]?.stepNumber ?? 1, 'in_progress');

      const target = pageForStep(tour, index);
      if (target && !pathnameRef.current.startsWith(target)) {
        setPhase('redirecting');
        navigate(target);
      } else {
        setPhase('running');
      }
    },
    [navigate, persist],
  );

  const startTour = useCallback(
    async (slug: string) => {
      setIsListOpen(false);
      let tour: GuideTour;
      try {
        tour = await fetchTour(slug); // lazy — only this tour's JSON is downloaded
      } catch {
        return;
      }
      const saved = getProgress(slug);
      const interrupted =
        saved?.status === 'in_progress' &&
        saved.currentStep > (tour.steps[0]?.stepNumber ?? 1) &&
        tour.steps.some((s) => s.stepNumber === saved.currentStep);

      if (interrupted && saved) {
        // Offer Resume/Restart instead of silently jumping in.
        setActiveTour(tour);
        setPendingResume(saved);
        setPhase('resume-prompt');
        return;
      }
      beginTour(tour, 0);
    },
    [beginTour],
  );

  const endTour = useCallback(() => {
    setPhase('idle');
    setActiveTour(null);
    setStepIndex(0);
    setPendingResume(null);
  }, []);

  const goToIndex = useCallback(
    (tour: GuideTour, index: number) => {
      setStepIndex(index);
      persist(tour, tour.steps[index].stepNumber, 'in_progress');
      void logEvent({ slug: tour.slug, type: 'step_viewed', stepNumber: tour.steps[index].stepNumber });
      const target = pageForStep(tour, index);
      if (target && !pathnameRef.current.startsWith(target)) {
        setPhase('redirecting');
        navigate(target);
      }
    },
    [navigate, persist],
  );

  const finish = useCallback(() => {
    if (!activeTour) return;
    void logEvent({
      slug: activeTour.slug,
      type: 'tour_completed',
      stepNumber: activeTour.steps[stepIndex]?.stepNumber,
      durationMs: Date.now() - tourStartedAtRef.current,
    });
    void saveProgress({
      slug: activeTour.slug,
      currentStep: activeTour.steps[activeTour.steps.length - 1].stepNumber,
      status: 'completed',
    });
    clearProgress(activeTour.slug);
    endTour();
  }, [activeTour, stepIndex, endTour]);

  const next = useCallback(() => {
    if (!activeTour) return;
    if (stepIndex >= activeTour.steps.length - 1) {
      finish();
      return;
    }
    goToIndex(activeTour, stepIndex + 1);
  }, [activeTour, stepIndex, finish, goToIndex]);

  const prev = useCallback(() => {
    if (!activeTour || stepIndex === 0) return;
    goToIndex(activeTour, stepIndex - 1);
  }, [activeTour, stepIndex, goToIndex]);

  const skip = useCallback(() => {
    if (!activeTour) return;
    void logEvent({
      slug: activeTour.slug,
      type: 'tour_skipped',
      stepNumber: activeTour.steps[stepIndex]?.stepNumber,
      durationMs: Date.now() - tourStartedAtRef.current,
    });
    void saveProgress({
      slug: activeTour.slug,
      currentStep: activeTour.steps[stepIndex]?.stepNumber ?? 1,
      status: 'skipped',
    });
    clearProgress(activeTour.slug);
    endTour();
  }, [activeTour, stepIndex, endTour]);

  /** Escape / X mid-tour: keep an in-progress checkpoint so the next launch offers Resume. */
  const stop = useCallback(() => {
    if (activeTour && phase === 'running') {
      persist(activeTour, activeTour.steps[stepIndex].stepNumber, 'in_progress');
      void logEvent({
        slug: activeTour.slug,
        type: 'step_abandoned',
        stepNumber: activeTour.steps[stepIndex]?.stepNumber,
        durationMs: Date.now() - tourStartedAtRef.current,
      });
    }
    endTour();
  }, [activeTour, phase, stepIndex, persist, endTour]);

  const resumeTour = useCallback(() => {
    if (!activeTour || !pendingResume) return;
    const idx = activeTour.steps.findIndex((s) => s.stepNumber === pendingResume.currentStep);
    beginTour(activeTour, idx >= 0 ? idx : 0);
  }, [activeTour, pendingResume, beginTour]);

  const restartTour = useCallback(() => {
    if (!activeTour) return;
    clearProgress(activeTour.slug);
    beginTour(activeTour, 0);
  }, [activeTour, beginTour]);

  /* ------------------------- redirect completion --------------------------- */

  useEffect(() => {
    if (phase !== 'redirecting' || !activeTour) return;
    const target = pageForStep(activeTour, stepIndex);
    if (location.pathname.startsWith(target)) {
      setPhase('running');
      return;
    }
    const t = window.setTimeout(() => setPhase('running'), REDIRECT_FALLBACK_MS);
    return () => window.clearTimeout(t);
  }, [phase, location.pathname, activeTour, stepIndex]);

  /* -------------------------------- value ---------------------------------- */

  const value = useMemo<GuideTourContextValue>(() => {
    const totalSteps = activeTour?.steps.length ?? 0;
    return {
      tours,
      toursStatus,
      isListOpen,
      openTourList,
      closeTourList,
      startTour,
      next,
      prev,
      skip,
      finish,
      stop,
      resumeTour,
      restartTour,
      phase,
      activeTour,
      step: activeTour?.steps[stepIndex] ?? null,
      stepIndex,
      totalSteps,
      isFirst: stepIndex === 0,
      isLast: totalSteps > 0 && stepIndex === totalSteps - 1,
      pendingResume,
    };
  }, [
    tours,
    toursStatus,
    isListOpen,
    openTourList,
    closeTourList,
    startTour,
    next,
    prev,
    skip,
    finish,
    stop,
    resumeTour,
    restartTour,
    phase,
    activeTour,
    stepIndex,
    pendingResume,
  ]);

  return <GuideTourContext.Provider value={value}>{children}</GuideTourContext.Provider>;
}

export { GuideTourContext };
