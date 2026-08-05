/**
 * Type contracts for the Setup Guide Tour feature.
 *
 * These mirror the backend `help-tour` module's interfaces so the exact same JSON shape works whether
 * a tour is loaded from the `/help-tour` API or from the bundled fallback. Keeping them inside the
 * isolated `modules/helpTour` folder means nothing here leaks into the rest of the app's type space.
 */

/** Where a tooltip sits relative to its target. `auto` lets the engine choose; `center` = no target. */
export type GuidePlacement = 'top' | 'bottom' | 'left' | 'right' | 'auto' | 'center';

/** Concrete placement after the engine resolves `auto`/viewport constraints (used to orient the arrow). */
export type ResolvedPlacement = 'top' | 'bottom' | 'left' | 'right' | 'center';

/** Future-proofing: a step can declare an interaction the engine may perform/observe. */
export type GuideStepActionType = 'none' | 'click' | 'navigate' | 'input';

export interface GuideStepAction {
  type: GuideStepActionType;
  /** Open-ended so new action kinds don't require a type change. */
  [key: string]: unknown;
}

/** One step in a walkthrough. `targetId` is matched against `[data-guide-id="..."]` — never a CSS selector. */
export interface GuideStep {
  stepNumber: number;
  /** Empty/absent → a centered "intro" step with no highlighted element. */
  targetId: string;
  title: string;
  description: string;
  placement?: GuidePlacement;
  nextButtonText?: string;
  previousButtonText?: string;
  image?: string;
  video?: string;
  action?: GuideStepAction;
  /** Optional per-step route override for cross-page tours. Falls back to the tour's `page`. */
  page?: string;
  /** Future: conditional display / branching / role gating without a schema change. */
  meta?: Record<string, unknown>;
}

/** A complete walkthrough. */
export interface GuideTour {
  id: string;
  title: string;
  slug: string;
  /** Route prefix this tour belongs to, e.g. '/work-flows'. Used for current-page detection/redirect. */
  page: string;
  /** Icon key resolved to an MUI icon by the shared help `iconMap`. */
  icon: string;
  description: string;
  /** Human-readable, e.g. '45 sec'. */
  estimatedDuration: string;
  isPublished: boolean;
  order: number;
  steps: GuideStep[];
  /** Future: gate visibility by role. */
  roles?: string[];
  /** Future: arbitrary metadata (analytics tags, branching config, …). */
  meta?: Record<string, unknown>;
}

/** List-view item: a tour without its (potentially large) steps array. */
export type GuideTourSummary = Omit<GuideTour, 'steps'> & { stepCount: number };

export type GuideProgressStatus = 'in_progress' | 'completed' | 'skipped';

/** Persisted resume point (localStorage + backend). */
export interface GuideProgressRecord {
  slug: string;
  /** `stepNumber` of the last-viewed step. */
  currentStep: number;
  status: GuideProgressStatus;
  updatedAt: string;
}

export type GuideEventType =
  | 'tour_started'
  | 'tour_completed'
  | 'tour_skipped'
  | 'step_viewed'
  | 'step_abandoned';

/** Analytics event sent (best-effort) to the backend. */
export interface GuideEventPayload {
  slug: string;
  type: GuideEventType;
  stepNumber?: number;
  durationMs?: number;
  meta?: Record<string, unknown>;
}

/** Body of `POST /help-tour/progress`. */
export interface SaveProgressPayload {
  slug: string;
  currentStep: number;
  status: GuideProgressStatus;
}

/** A viewport-relative rectangle (from getBoundingClientRect, trimmed to what we need). */
export interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

/** Result of measuring a step's target and choosing where the tooltip goes. */
export interface TargetPosition {
  /** null when the target element isn't in the DOM, or for a centered step. */
  rect: Rect | null;
  placement: ResolvedPlacement;
}
