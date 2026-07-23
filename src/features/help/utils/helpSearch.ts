import type { HelpContent, HelpSearchResult } from '../types/help.types';

/**
 * Client-side Help search engine.
 *
 * Builds a small in-memory index over categories, articles and FAQs once (when content loads), then
 * answers queries synchronously — no per-keystroke work beyond a linear scan of the index, which is
 * trivially fast for this content size. Matching is case-insensitive and partial (substring), with
 * separate weighting for title / description / keyword hits so results rank intuitively:
 *
 *   typing "exec"   -> Execution, Execution Reports, Execution Status, Execution Failure ...
 *   typing "report" -> Execution Reports, Export Reports, Failed Reports ...
 */

interface IndexEntry {
  type: HelpSearchResult['type'];
  id: string;
  title: string;
  description: string;
  categoryId: string;
  /** Pre-lowercased haystacks so query time does no allocation. */
  titleLc: string;
  descriptionLc: string;
  keywordsLc: string[];
}

export class HelpSearchIndex {
  private readonly entries: IndexEntry[] = [];

  constructor(content: HelpContent) {
    for (const category of content.categories) {
      this.entries.push({
        type: 'category',
        id: category.id,
        title: category.title,
        description: category.description,
        categoryId: category.id,
        titleLc: category.title.toLowerCase(),
        descriptionLc: category.description.toLowerCase(),
        keywordsLc: category.keywords.map((k) => k.toLowerCase()),
      });

      for (const article of category.articles) {
        this.entries.push({
          type: 'article',
          id: article.id,
          title: article.title,
          description: article.description,
          categoryId: category.id,
          titleLc: article.title.toLowerCase(),
          descriptionLc: article.description.toLowerCase(),
          keywordsLc: article.keywords.map((k) => k.toLowerCase()),
        });
      }
    }

    for (const faq of content.faqs) {
      this.entries.push({
        type: 'faq',
        id: faq.id,
        title: faq.question,
        description: faq.answer,
        categoryId: faq.category,
        titleLc: faq.question.toLowerCase(),
        descriptionLc: faq.answer.toLowerCase(),
        keywordsLc: faq.keywords.map((k) => k.toLowerCase()),
      });
    }
  }

  /** Ranked results for a term. A blank term yields an empty list (caller shows the home screen). */
  search(term: string): HelpSearchResult[] {
    const q = term.trim().toLowerCase();
    if (!q) return [];

    const results: HelpSearchResult[] = [];
    for (const entry of this.entries) {
      const score = this.score(q, entry);
      if (score > 0) {
        results.push({
          type: entry.type,
          id: entry.id,
          title: entry.title,
          description: entry.description,
          categoryId: entry.categoryId,
          score,
        });
      }
    }
    return results.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  }

  /** title (3) > description (2) > keyword (1). */
  private score(q: string, entry: IndexEntry): number {
    let score = 0;
    if (entry.titleLc.includes(q)) score += 3;
    if (entry.descriptionLc.includes(q)) score += 2;
    if (entry.keywordsLc.some((k) => k.includes(q))) score += 1;
    return score;
  }
}

/** Convenience factory. */
export function buildHelpIndex(content: HelpContent): HelpSearchIndex {
  return new HelpSearchIndex(content);
}
