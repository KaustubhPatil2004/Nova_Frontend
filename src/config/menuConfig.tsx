import {
  Dashboard,
  Assessment,
  BugReport,
  Storage,
  Analytics,
  FolderShared,
  PlayArrowOutlined,
  Hub,
} from '@mui/icons-material';
import { MenuItem } from '../components/layout/SidebarMenuItem';

// Navigation paths - centralized route management
export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  TEST_ACTIONS: '/test-actions',
  TEST_CASES: '/work-flows',
  TEST_SUITES: '/test-suites',
  SUITE_EXECUTION: '/suite-execution',
  TEST_REPORTS: '/test-reports',
  GLOBAL_PROPERTIES: '/global-properties',
  DELTA_TEST: '/delta-test',
} as const;

/**
 * Sidebar items. `isAdmin` hides the integration section for non-admins — the page and the
 * API enforce that too; this only keeps a link they can't use out of the way.
 */
export const createMenuItems = (
  navigate: (path: string) => void,
  isAdmin = false,
): MenuItem[] => [
  {
    text: 'Dashboard',
    shortText: 'Dashboard',
    icon: <Dashboard />,
    onClick: () => navigate(ROUTES.DASHBOARD),
  },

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
    text: 'Work Flows',         
    shortText: 'Work Flows',
    icon: <BugReport />,
    onClick: () => navigate(ROUTES.TEST_CASES),
  },
  {
    text: 'Test Suites',
    shortText: 'Suites',
    icon: <Storage />,
    onClick: () => navigate(ROUTES.TEST_SUITES),
  },

  // 🔹 Resources Section
  {
    text: 'Resources',
    shortText: 'Resources',
    icon: <FolderShared />,
    divider: true,
    // onClick: () => navigate(ROUTES.RESOURCES),
  },
  {
    text: 'Global Properties',
    shortText: 'Global',
    icon: <FolderShared />,
    // divider: true,
    onClick: () => navigate(ROUTES.GLOBAL_PROPERTIES),
  },
  {
    text: 'Execution',
    shortText: 'Execution',
    icon: <PlayArrowOutlined />,
    divider: true,
  },
  {
    text: 'Suite Execution',
    shortText: 'Execution',
    icon: <PlayArrowOutlined />,
    onClick: () => navigate(ROUTES.SUITE_EXECUTION),
  },
  {
    text: 'Test Reports',
    shortText: 'Reports',
    icon: <Analytics />,
    onClick: () => navigate(ROUTES.TEST_REPORTS),
  },

  // 🔹 Integrations (admin only)
  ...(isAdmin
    ? ([
        {
          text: 'Integrations',
          shortText: 'Integrations',
          icon: <Hub />,
          divider: true,
        },
        {
          text: 'DeltaTest',
          shortText: 'DeltaTest',
          icon: <Hub />,
          onClick: () => navigate(ROUTES.DELTA_TEST),
        },
      ] as MenuItem[])
    : []),
];
