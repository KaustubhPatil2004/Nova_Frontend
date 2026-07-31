import ApiClient from '@/utils/api-client';
import type {
  GuideEventPayload,
  GuideTour,
  GuideTourSummary,
  SaveProgressPayload,
} from '../types/guide';

/**
 * Data-access layer for the Setup Guide Tour feature.
 *
 * Follows the project's existing `ApiClient.request` pattern (same auth header + `VITE_BASE_URL`) and
 * the Help Center's "API first, bundled fallback, cache per session" strategy:
 *   - the tour list and each selected tour are fetched lazily and cached in-module;
 *   - only the selected tour's full step JSON is ever downloaded (list responses omit steps);
 *   - progress + analytics are best-effort POSTs — a failure never blocks the UI.
 */

interface Envelope<T> {
  success: boolean;
  data: T;
}

const BASE = import.meta.env.VITE_BASE_URL ?? '';

let listCache: GuideTourSummary[] | null = null;
const tourCache = new Map<string, GuideTour>();

async function loadBundled(): Promise<GuideTour[]> {
  const mod = await import('../data/bundledTours');
  return mod.bundledTours;
}

function toSummary(tour: GuideTour): GuideTourSummary {
  const { steps, ...rest } = tour;
  return { ...rest, stepCount: steps.length };
}

function bundledSummaries(tours: GuideTour[]): GuideTourSummary[] {
  return tours
    .filter((t) => t.isPublished)
    .sort((a, b) => a.order - b.order)
    .map(toSummary);
}

/** All published tours (list view). Prefers the API, falls back to bundled data. Cached per session. */
export async function fetchTours(): Promise<GuideTourSummary[]> {
  if (listCache) return listCache;
  try {
    const res = await ApiClient.request<Envelope<GuideTourSummary[]>>({
      url: `${BASE}/help-tour`,
      method: 'GET',
    });
    const data = res.data?.data;
    if (!Array.isArray(data) || data.length === 0) throw new Error('Tour list unavailable from API');
    listCache = data;
  } catch {
    listCache = bundledSummaries(await loadBundled());
  }
  return listCache;
}

/** One tour with its full steps (lazy — only the selected tour is downloaded). Cached per session. */
export async function fetchTour(slug: string): Promise<GuideTour> {
  const cached = tourCache.get(slug);
  if (cached) return cached;
  try {
    const res = await ApiClient.request<Envelope<GuideTour>>({
      url: `${BASE}/help-tour/${encodeURIComponent(slug)}`,
      method: 'GET',
    });
    const data = res.data?.data;
    if (!data || !Array.isArray(data.steps)) throw new Error('Tour unavailable from API');
    tourCache.set(slug, data);
    return data;
  } catch {
    const found = (await loadBundled()).find((t) => t.slug === slug && t.isPublished);
    if (!found) throw new Error(`Guide tour "${slug}" not found`);
    tourCache.set(slug, found);
    return found;
  }
}

/** Persist the user's progress server-side (best-effort; localStorage is the resume source of truth). */
export async function saveProgress(payload: SaveProgressPayload): Promise<void> {
  try {
    await ApiClient.request({ url: `${BASE}/help-tour/progress`, method: 'POST', body: payload });
  } catch {
    /* swallow — resume still works from localStorage */
  }
}

/** Fire-and-forget analytics. Never throws. */
export async function logEvent(payload: GuideEventPayload): Promise<void> {
  try {
    await ApiClient.request({ url: `${BASE}/help-tour/event`, method: 'POST', body: payload });
  } catch {
    /* analytics is non-critical */
  }
}

/** Test/util escape hatch to reset the in-module caches. */
export function __resetGuideCache(): void {
  listCache = null;
  tourCache.clear();
}
