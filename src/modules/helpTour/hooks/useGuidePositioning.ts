import { useCallback, useEffect, useState } from 'react';
import type { GuidePlacement, ResolvedPlacement, Rect, TargetPosition } from '../types/guide';

/**
 * Measures a step's target element and decides where its tooltip should sit.
 *
 * Responsibilities (kept out of the components so they stay presentational):
 *  - resolve the target from `[data-guide-id="…"]` (never a CSS selector);
 *  - scroll it into view when the step changes, then measure once it settles;
 *  - keep the measured rect fresh on scroll/resize;
 *  - turn a desired placement (or `auto`) into a concrete side that actually fits the viewport.
 */

/** Rough tooltip footprint used only to decide which side has enough room. */
const TOOLTIP_ESTIMATE = { width: 340, height: 210 };
/** Gap between the highlighted element and the tooltip. */
export const TOOLTIP_GAP = 14;

function measure(el: Element): Rect {
  const r = el.getBoundingClientRect();
  return { top: r.top, left: r.left, width: r.width, height: r.height };
}

function findTarget(targetId: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-guide-id="${CSS.escape(targetId)}"]`);
}

function sideFits(rect: Rect, side: ResolvedPlacement): boolean {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  switch (side) {
    case 'bottom':
      return vh - (rect.top + rect.height) >= TOOLTIP_ESTIMATE.height + TOOLTIP_GAP;
    case 'top':
      return rect.top >= TOOLTIP_ESTIMATE.height + TOOLTIP_GAP;
    case 'right':
      return vw - (rect.left + rect.width) >= TOOLTIP_ESTIMATE.width + TOOLTIP_GAP;
    case 'left':
      return rect.left >= TOOLTIP_ESTIMATE.width + TOOLTIP_GAP;
    default:
      return true;
  }
}

/** Honour an explicit placement when it fits; otherwise pick the side with the most room. */
function resolvePlacement(rect: Rect, desired: GuidePlacement): ResolvedPlacement {
  if (desired === 'center') return 'center';
  if (desired && desired !== 'auto' && sideFits(rect, desired)) return desired;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const room: Record<Exclude<ResolvedPlacement, 'center'>, number> = {
    bottom: vh - (rect.top + rect.height),
    top: rect.top,
    right: vw - (rect.left + rect.width),
    left: rect.left,
  };
  return (Object.keys(room) as Array<Exclude<ResolvedPlacement, 'center'>>).sort(
    (a, b) => room[b] - room[a],
  )[0];
}

/**
 * @param targetId  the step's `data-guide-id`, or undefined for a centered step
 * @param desired   requested placement (defaults to `auto`)
 * @param stepKey   a value that changes per step — triggers a fresh scroll-into-view + measure
 */
export function useGuidePositioning(
  targetId: string | undefined,
  desired: GuidePlacement = 'auto',
  stepKey: number | string = 0,
): TargetPosition & { recompute: () => void } {
  const [pos, setPos] = useState<TargetPosition>({ rect: null, placement: 'center' });

  const recompute = useCallback(() => {
    if (!targetId) {
      setPos({ rect: null, placement: 'center' });
      return;
    }
    const el = findTarget(targetId);
    if (!el) {
      setPos({ rect: null, placement: 'center' });
      return;
    }
    const rect = measure(el);
    setPos({ rect, placement: resolvePlacement(rect, desired) });
  }, [targetId, desired]);

  // On step change: scroll the target into view, then measure once the smooth scroll settles.
  useEffect(() => {
    if (!targetId) {
      setPos({ rect: null, placement: 'center' });
      return;
    }
    const el = findTarget(targetId);
    if (!el) {
      setPos({ rect: null, placement: 'center' });
      return;
    }
    el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    const t1 = window.setTimeout(recompute, 60);
    const t2 = window.setTimeout(recompute, 340);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [targetId, stepKey, recompute]);

  // Keep the rect in sync while the step is shown.
  useEffect(() => {
    if (!targetId) return;
    const onChange = () => recompute();
    window.addEventListener('scroll', onChange, true);
    window.addEventListener('resize', onChange);
    return () => {
      window.removeEventListener('scroll', onChange, true);
      window.removeEventListener('resize', onChange);
    };
  }, [targetId, recompute]);

  return { ...pos, recompute };
}
