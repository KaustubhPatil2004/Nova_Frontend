import { describe, it, expect } from 'vitest';
import { resolveRouteHelp } from '../data/helpContent';

/**
 * Verifies the contextual-help route mapping used to highlight the right category and render the
 * "You are currently on X" banner.
 */
describe('resolveRouteHelp', () => {
  it('maps /test-reports to Reports', () => {
    expect(resolveRouteHelp('/test-reports')?.categoryId).toBe('reports');
    expect(resolveRouteHelp('/test-reports')?.pageLabel).toBe('Execution Reports');
  });

  it('maps /work-flows (Workflows) to Test Management', () => {
    expect(resolveRouteHelp('/work-flows')?.categoryId).toBe('test-management');
    expect(resolveRouteHelp('/work-flows')?.pageLabel).toBe('Workflows');
  });

  it('maps /test-actions to Test Management with the right label', () => {
    const meta = resolveRouteHelp('/test-actions');
    expect(meta?.categoryId).toBe('test-management');
    expect(meta?.pageLabel).toBe('Test Actions');
  });

  it('resolves nested routes via longest-prefix match', () => {
    expect(resolveRouteHelp('/test-reports/123')?.categoryId).toBe('reports');
    expect(resolveRouteHelp('/work-flows/abc')?.categoryId).toBe('test-management');
  });

  it('returns null for unmapped routes (e.g. /login)', () => {
    expect(resolveRouteHelp('/login')).toBeNull();
  });
});
