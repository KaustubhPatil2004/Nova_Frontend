import {
    Dashboard,
    Assessment,
    BugReport,
    Storage,
    PlayArrow,
    Analytics
} from '@mui/icons-material';
import { MenuItem } from '../components/layout/SidebarMenuItem';

// Navigation paths - centralized route management
export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  TEST_ACTIONS: '/test-actions',
  TEST_CASES: '/test-cases',
  TEST_SUITES: '/test-suites',
  TEST_EXECUTION: '/test-execution',
  TEST_REPORTS: '/test-reports',
} as const;

// Menu configuration with navigation function support
export const createMenuItems = (navigate: (path: string) => void): MenuItem[] => [
    // Main Navigation
    {
        text: 'Dashboard',
        shortText: 'Dashboard',
        icon: <Dashboard />,
        onClick: () => navigate(ROUTES.DASHBOARD),
    },

    // Test Management Section
    {
        text: 'Test Management',
        shortText: 'Test Mgmt',
        icon: <Assessment />,
        divider: true,
    },
    {
        text: 'Test Actions',
        shortText: 'Actions',
        icon: <Assessment />,
        onClick: () => navigate(ROUTES.TEST_ACTIONS),
    },
    {
        text: 'Test Cases',
        shortText: 'Cases',
        icon: <BugReport />,
        onClick: () => navigate(ROUTES.TEST_CASES),
    },
    {
        text: 'Test Suites',
        shortText: 'Suites',
        icon: <Storage />,
        onClick: () => navigate(ROUTES.TEST_SUITES),
    },

    // Execution Section
    {
        text: 'Execution',
        shortText: 'Execution',
        icon: <PlayArrow />,
        divider: true,
    },
    {
        text: 'Test Execution',
        shortText: 'Execute',
        icon: <PlayArrow />,
        onClick: () => navigate(ROUTES.TEST_EXECUTION),
    },
    {
        text: 'Test Reports',
        shortText: 'Reports',
        icon: <Analytics />,
        onClick: () => navigate(ROUTES.TEST_REPORTS),
    },
];