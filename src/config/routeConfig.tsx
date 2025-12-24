import Dashboard from '@/pages/Dashboard/Dashboard';
import TestActions from '@/pages/TestActions/TestActions';
import TestCases from '@/pages/TestCases/TestCases';
import TestSuites from '@/pages/TestSuites/TestSuites';
import TestExecution from '@/pages/TestExecution/TestExecution';
import TestReports from '@/pages/TestReports/TestReports';
import EditTestAction from '@/pages/TestActions/EditTestAction';
import EditTestCase from '@/pages/TestCases/EditTestCase';
import TestReportsDetails from '@/pages/TestReports/TestReportsDetails';
import Login from '@/pages/LoginPage/LoginPage';
import NotFound from '@/pages/NotFound';
import { JSX } from 'react';

export interface AppRoute {
  path: string;
  element: JSX.Element;
  isProtected?: boolean;
}

export const routes: AppRoute[] = [
  // Public routes
  {
    path: '/login',
    element: <Login />,
    isProtected: false,
  },
  {
    path: '/health',
    element: <div>OK</div>,
    isProtected: false,
  },
  {
    path: '/health-check',
    element: <div>OK</div>,
    isProtected: false,
  },

  // Protected routes
  {
    path: '/',
    element: <Dashboard />,
    isProtected: true,
  },
  {
    path: '/dashboard',
    element: <Dashboard />,
    isProtected: true,
  },
  {
    path: '/test-actions',
    element: <TestActions />,
    isProtected: true,
  },
  {
    path: '/test-actions/:actionId',
    element: <EditTestAction />,
    isProtected: true,
  },
  {
    path: '/test-cases',
    element: <TestCases />,
    isProtected: true,
  },
  {
    path: '/test-cases/:testCaseId',
    element: <EditTestCase />,
    isProtected: true,
  },
  {
    path: '/test-suites',
    element: <TestSuites />,
    isProtected: true,
  },
  {
    path: '/test-execution',
    element: <TestExecution />,
    isProtected: true,
  },
  {
    path: '/test-reports',
    element: <TestReports />,
    isProtected: true,
  },
  {
    path: '/test-reports/:testCaseId',
    element: <TestReportsDetails />,
    isProtected: true,
  },

  // Fallback
  {
    path: '*',
    element: <NotFound />,
    isProtected: false,
  },
];
