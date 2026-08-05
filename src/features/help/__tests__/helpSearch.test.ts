import { describe, it, expect } from 'vitest';
import { HelpSearchIndex } from '../utils/helpSearch';
import { bundledHelpContent } from '../data/helpContent';

/**
 * Unit tests for the client-side search engine, exercising the spec's requirements: partial matching,
 * case-insensitivity, keyword matching and intuitive ranking.
 */
describe('HelpSearchIndex', () => {
  const index = new HelpSearchIndex(bundledHelpContent);

  it('returns nothing for an empty or blank query', () => {
    expect(index.search('')).toEqual([]);
    expect(index.search('   ')).toEqual([]);
  });

  it('is case-insensitive', () => {
    expect(index.search('EXECUTION').length).toBe(index.search('execution').length);
  });

  it('matches partial terms ("exec" -> Execution)', () => {
    const titles = index.search('exec').map((r) => r.title.toLowerCase());
    expect(titles.some((t) => t.includes('execution'))).toBe(true);
  });

  it('"report" returns the report-related entries', () => {
    const titles = index.search('report').map((r) => r.title.toLowerCase());
    expect(titles.some((t) => t.includes('execution reports'))).toBe(true);
    expect(titles.some((t) => t.includes('export reports'))).toBe(true);
    expect(titles.some((t) => t.includes('failed reports'))).toBe(true);
  });

  it('matches on keywords absent from title/description ("queue")', () => {
    expect(index.search('queue').length).toBeGreaterThan(0);
  });

  it('spans categories, articles and faqs', () => {
    const types = new Set(index.search('execution').map((r) => r.type));
    expect(types.has('category')).toBe(true);
    expect(types.has('article')).toBe(true);
  });

  it('ranks a title match above a keyword-only match', () => {
    const results = index.search('execution');
    expect(results[0].title.toLowerCase()).toContain('execution');
    // Sorted descending by score.
    for (let i = 1; i < results.length; i++) {
      expect(results[i - 1].score).toBeGreaterThanOrEqual(results[i].score);
    }
  });

  it('carries the parent categoryId on article hits so they can be opened', () => {
    const articleHit = index.search('run suite').find((r) => r.type === 'article');
    expect(articleHit?.categoryId).toBe('execution');
  });
});
