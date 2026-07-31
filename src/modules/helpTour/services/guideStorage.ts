import type { GuideProgressRecord, GuideProgressStatus } from '../types/guide';

/**
 * LocalStorage persistence for tour progress — the source of truth for the "Resume or Restart?" prompt.
 *
 * Kept separate from `guide.service` (which talks to the backend) so the two concerns stay independent:
 * resume must work instantly and offline, whereas the server copy is best-effort analytics/continuity.
 * All access is defensive: storage can be unavailable (private mode) or hold stale/corrupt JSON.
 */

const STORAGE_KEY = 'nova.helpTour.progress.v1';

type ProgressStore = Record<string, GuideProgressRecord>;

function readStore(): ProgressStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ProgressStore) : {};
  } catch {
    return {};
  }
}

function writeStore(store: ProgressStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    /* quota exceeded / unavailable — progress simply won't persist this session */
  }
}

export function getProgress(slug: string): GuideProgressRecord | null {
  return readStore()[slug] ?? null;
}

export function setProgress(slug: string, currentStep: number, status: GuideProgressStatus): void {
  const store = readStore();
  store[slug] = { slug, currentStep, status, updatedAt: new Date().toISOString() };
  writeStore(store);
}

export function clearProgress(slug: string): void {
  const store = readStore();
  if (store[slug]) {
    delete store[slug];
    writeStore(store);
  }
}
