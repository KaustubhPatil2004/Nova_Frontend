import type { HelpContent } from '../types/help.types';

/**
 * Lazily loads Help Center content, only ever invoked when the modal first opens.
 *
 * Strategy: try the live backend `/help` API first (so server-side content edits show up without a
 * redeploy); if that fails for any reason — offline, error, dev without backend — fall back to the
 * bundled JSON. The bundled data lives behind a dynamic `import()` so it is code-split into its own
 * chunk and never inflates the initial app bundle.
 *
 * The result is cached in-module for the session, so re-opening the Help Center is instant.
 */

let cache: HelpContent | null = null;
let inflight: Promise<HelpContent> | null = null;

async function loadBundled(): Promise<HelpContent> {
  const mod = await import('../data/helpContent');
  return mod.bundledHelpContent;
}

async function loadFromApi(): Promise<HelpContent> {
  const { fetchHelpContent } = await import('../api/help.api');
  return fetchHelpContent();
}

/** Returns the help content, preferring the API and falling back to bundled JSON. Cached per session. */
export async function loadHelpContent(): Promise<HelpContent> {
  if (cache) return cache;
  if (inflight) return inflight;

  inflight = (async () => {
    try {
      cache = await loadFromApi();
    } catch {
      cache = await loadBundled();
    }
    inflight = null;
    return cache;
  })();

  return inflight;
}

/** Test/util escape hatch to reset the module cache. */
export function __resetHelpContentCache(): void {
  cache = null;
  inflight = null;
}
