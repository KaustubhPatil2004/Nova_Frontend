import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@mui/material';
import { MemoryRouter } from 'react-router-dom';
import { blueTheme } from '@/theme/theme';
import { HelpCenterProvider, useHelpCenter, HelpKeyboardShortcut, HelpCenterRoot } from '../index';
import { GuideTourProvider } from '@/modules/helpTour';
import { __resetHelpContentCache } from '../utils/helpContentLoader';

/**
 * Stand-in for the real open trigger, which now lives in the app's left sidebar (menuConfig.tsx)
 * and isn't mounted in this isolated Help harness. Keeps the "open help center" button the tests
 * click while exercising the same context entry point (useHelpCenter().open).
 */
function OpenHelpButton() {
  const { open } = useHelpCenter();
  return (
    <button type="button" aria-label="Open help center" aria-haspopup="dialog" onClick={open}>
      Help
    </button>
  );
}

/**
 * Component/integration tests for the Help Center: modal open/close, backdrop behaviour,
 * accessibility, search, contextual help, in-modal navigation and keyboard support.
 *
 * The backend API is mocked to reject so the content loader deterministically falls back to the
 * bundled JSON — no network, and it also exercises the fallback path.
 */
vi.mock('../api/help.api', () => ({
  fetchHelpContent: vi.fn().mockRejectedValue(new Error('offline')),
}));

function renderHelp(route = '/test-reports') {
  return render(
    <ThemeProvider theme={blueTheme}>
      <MemoryRouter initialEntries={[route]}>
        {/* HelpHome now offers a "Setup Guide Tour" tile, so it needs the GuideTourProvider in scope. */}
        <GuideTourProvider>
          <HelpCenterProvider>
            <HelpKeyboardShortcut />
            <OpenHelpButton />
            <HelpCenterRoot />
          </HelpCenterProvider>
        </GuideTourProvider>
      </MemoryRouter>
    </ThemeProvider>,
  );
}

const openButton = () => screen.getByRole('button', { name: /open help center/i });

beforeEach(() => __resetHelpContentCache());

describe('Help open triggers', () => {
  it('exposes an accessible open trigger', () => {
    renderHelp();
    expect(openButton()).toBeInTheDocument();
    expect(openButton()).toHaveAttribute('aria-haspopup', 'dialog');
  });

  it('does not mount the modal until opened (lazy)', () => {
    renderHelp();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the Help Center with the "?" keyboard shortcut', async () => {
    const user = userEvent.setup();
    renderHelp();
    await user.keyboard('?');
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });
});

describe('Help Center modal', () => {
  it('opens on click and shows all categories', async () => {
    const user = userEvent.setup();
    renderHelp();
    await user.click(openButton());
    const dialog = await screen.findByRole('dialog');
    expect(await within(dialog).findByText('Getting Started')).toBeInTheDocument();
    for (const title of ['Test Management', 'Execution', 'Reports', 'Global Properties', 'Troubleshooting']) {
      expect(within(dialog).getByText(title)).toBeInTheDocument();
    }
  });

  it('exposes an accessible name via aria-labelledby', async () => {
    const user = userEvent.setup();
    renderHelp();
    await user.click(openButton());
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAccessibleName(/help center/i);
  });

  it('closes on Escape', async () => {
    const user = userEvent.setup();
    renderHelp();
    await user.click(openButton());
    await screen.findByRole('dialog');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('closes on clicking the close button', async () => {
    const user = userEvent.setup();
    renderHelp();
    await user.click(openButton());
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /close help center/i }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});

describe('Contextual help', () => {
  it('shows "You are currently on X" for the active route', async () => {
    const user = userEvent.setup();
    renderHelp('/test-reports');
    await user.click(openButton());
    const dialog = await screen.findByRole('dialog');
    expect(
      await within(dialog).findByText(/you are currently on execution reports/i),
    ).toBeInTheDocument();
  });
});

describe('Search', () => {
  it('filters instantly and lists matching results', async () => {
    const user = userEvent.setup();
    renderHelp();
    await user.click(openButton());
    const dialog = await screen.findByRole('dialog');
    await within(dialog).findByText('Getting Started');

    const searchbox = within(dialog).getByRole('searchbox', { name: /search help topics/i });
    await user.type(searchbox, 'report');

    const listbox = await within(dialog).findByRole('listbox', { name: /search results/i });
    expect(within(listbox).getByText('Execution Reports')).toBeInTheDocument();
    expect(within(listbox).getByText('Export Reports')).toBeInTheDocument();
  });

  it('supports arrow-key navigation between results', async () => {
    const user = userEvent.setup();
    renderHelp();
    await user.click(openButton());
    const dialog = await screen.findByRole('dialog');
    await within(dialog).findByText('Getting Started');

    await user.type(within(dialog).getByRole('searchbox'), 'execution');
    const listbox = await within(dialog).findByRole('listbox');
    const options = within(listbox).getAllByRole('option');
    expect(options.length).toBeGreaterThan(1);

    options[0].focus();
    await user.keyboard('{ArrowDown}');
    expect(options[1]).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(options[0]).toHaveFocus();
  });
});

describe('In-modal navigation', () => {
  it('opens a category, drills into an article, and goes back', async () => {
    const user = userEvent.setup();
    renderHelp();
    await user.click(openButton());
    const dialog = await screen.findByRole('dialog');

    await user.click(await within(dialog).findByRole('button', { name: /Execution\. Execute Suites/i }));
    expect(await within(dialog).findByText('Run Suite')).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /Run Suite/i }));
    expect(await within(dialog).findByText('Starting a run')).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /go back/i }));
    expect(await within(dialog).findByText('Run Suite')).toBeInTheDocument();
  });
});
