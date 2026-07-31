import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@mui/material';
import { MemoryRouter } from 'react-router-dom';
import { blueTheme } from '@/theme/theme';
import { GuideTourProvider } from '../context/GuideTourProvider';
import { useGuideTour } from '../hooks/useGuideTour';
import GuideTourExperience from '../components/GuideTourExperience';

/**
 * Integration tests for the tour engine: the service is mocked so a deterministic 2-step tour drives
 * start → next → finish, and the localStorage-backed Resume prompt after an interrupted tour.
 */

// Defined inside the factory because vi.mock is hoisted above module-level consts.
vi.mock('../services/guide.service', () => {
  const demoTour = {
    id: 'demo',
    slug: 'demo',
    title: 'Demo',
    page: '/dashboard',
    icon: 'RocketLaunch',
    description: 'A demo tour',
    estimatedDuration: '20 sec',
    isPublished: true,
    order: 1,
    steps: [
      { stepNumber: 1, targetId: 't1', title: 'First Step', description: 'Do this first', placement: 'bottom' },
      { stepNumber: 2, targetId: 't2', title: 'Second Step', description: 'Then this', placement: 'bottom', nextButtonText: 'Finish' },
    ],
  };
  return {
    fetchTours: vi.fn().mockResolvedValue([{ ...demoTour, stepCount: 2 }]),
    fetchTour: vi.fn().mockResolvedValue(demoTour),
    saveProgress: vi.fn().mockResolvedValue(undefined),
    logEvent: vi.fn().mockResolvedValue(undefined),
  };
});

function Harness() {
  const { startTour } = useGuideTour();
  return (
    <>
      <button type="button" onClick={() => startTour('demo')}>
        launch
      </button>
      <div data-guide-id="t1">Target One</div>
      <div data-guide-id="t2">Target Two</div>
      <GuideTourExperience />
    </>
  );
}

function renderTour() {
  return render(
    <ThemeProvider theme={blueTheme}>
      <MemoryRouter initialEntries={['/dashboard']}>
        <GuideTourProvider>
          <Harness />
        </GuideTourProvider>
      </MemoryRouter>
    </ThemeProvider>,
  );
}

beforeEach(() => {
  // jsdom's default opaque origin disables localStorage; install a fresh in-memory one per test so the
  // Resume-persistence path is exercisable (the module itself degrades gracefully without it).
  const store: Record<string, string> = {};
  const mockStorage = {
    getItem: (k: string) => (k in store ? store[k] : null),
    setItem: (k: string, v: string) => {
      store[k] = String(v);
    },
    removeItem: (k: string) => {
      delete store[k];
    },
    clear: () => {
      Object.keys(store).forEach((k) => delete store[k]);
    },
    key: (i: number) => Object.keys(store)[i] ?? null,
    get length() {
      return Object.keys(store).length;
    },
  };
  Object.defineProperty(globalThis, 'localStorage', { value: mockStorage, configurable: true });

  // jsdom doesn't implement scrollIntoView; the positioning hook calls it on each step.
  Element.prototype.scrollIntoView = vi.fn();
});

describe('Guide tour engine', () => {
  it('runs a tour from first step to finish', async () => {
    const user = userEvent.setup();
    renderTour();

    await user.click(screen.getByRole('button', { name: /launch/i }));

    expect(await screen.findByText('First Step')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /next/i }));
    expect(await screen.findByText('Second Step')).toBeInTheDocument();

    // Last step's primary button uses the step's custom "Finish" label.
    await user.click(screen.getByRole('button', { name: /finish/i }));
    await waitFor(() => expect(screen.queryByText('Second Step')).not.toBeInTheDocument());
  });

  it('offers Resume after an interrupted tour (Escape mid-way)', async () => {
    const user = userEvent.setup();
    renderTour();

    await user.click(screen.getByRole('button', { name: /launch/i }));
    await screen.findByText('First Step');
    await user.click(screen.getByRole('button', { name: /next/i }));
    await screen.findByText('Second Step');

    // Interrupt: Escape stores an in-progress checkpoint.
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByText('Second Step')).not.toBeInTheDocument());

    // Re-launching the same tour now asks to Resume or Restart.
    await user.click(screen.getByRole('button', { name: /launch/i }));
    expect(await screen.findByRole('button', { name: /^restart$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^resume$/i })).toBeInTheDocument();
  });
});
