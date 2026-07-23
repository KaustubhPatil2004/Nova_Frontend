import ApiClient from '@/utils/api-client';
import type { HelpCategory, HelpContent, HelpFaq } from '../types/help.types';

/**
 * Thin wrapper over the backend `/help` API, following the project's existing `ApiClient.request`
 * pattern (same auth header handling, same `VITE_BASE_URL`). These are read-only GETs; no existing
 * endpoint is touched.
 *
 * The Help Center prefers this live content but always falls back to bundled JSON (see
 * helpContentLoader), so the UI keeps working even if the API is unavailable or offline.
 */

interface HelpEnvelope<T> {
  success: boolean;
  data: T;
}

const BASE = import.meta.env.VITE_BASE_URL ?? '';

/** Fetch all categories (with articles) and FAQs, combined into one HelpContent bundle. */
export async function fetchHelpContent(): Promise<HelpContent> {
  const [categoriesRes, faqsRes] = await Promise.all([
    ApiClient.request<HelpEnvelope<HelpCategory[]>>({
      url: `${BASE}/help/categories`,
      method: 'GET',
    }),
    ApiClient.request<HelpEnvelope<HelpFaq[]>>({
      url: `${BASE}/help/faqs`,
      method: 'GET',
    }),
  ]);

  const categories = categoriesRes.data?.data;
  const faqs = faqsRes.data?.data;

  if (!Array.isArray(categories) || categories.length === 0) {
    throw new Error('Help content unavailable from API');
  }

  return { categories, faqs: Array.isArray(faqs) ? faqs : [] };
}
