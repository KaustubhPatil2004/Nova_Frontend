import Dashboard from '@/pages/Dashboard/Dashboard';
import TestActions from '@/pages/TestActions/TestActions';
import TestCases from '@/pages/TestCases/TestCases';
import TestSuites from '@/pages/TestSuites/TestSuites';
import EditTestSuite from '@/pages/TestSuites/EditTestSuite';
import TestReports from '@/pages/TestReports/TestReports';
import EditTestAction from '@/pages/TestActions/EditTestAction';
import EditTestCase from '@/pages/TestCases/EditTestCase';
import TestReportsDetails from '@/pages/TestReports/TestReportsDetails';
import GlobalProperties from '@/pages/Resources/GlobalProperties'; // 👈 NEW
import DeltaTestManagement from '@/pages/Settings/DeltaTestManagement';
import Login from '@/pages/LoginPage/LoginPage';
import ForgotPasswordPage from '@/pages/ForgotPassword/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/ForgotPassword/ResetPasswordPage';
import NotFound from '@/pages/NotFound';
import { JSX } from 'react';
import SuiteExecution from '@/pages/SuiteExecution/SuiteExecution';
import SuiteExecutionHistory from '@/pages/SuiteExecution/SuiteExecutionHistory';

export interface AppRoute {
  path: string;
  element: JSX.Element;
  isProtected?: boolean;
}

export const routes: AppRoute[] = [
  // Public
  { path: '/login', element: <Login />, isProtected: false },
  { path: '/forgot-password', element: <ForgotPasswordPage />, isProtected: false },
  { path: '/reset-password', element: <ResetPasswordPage />, isProtected: false },
  { path: '/health', element: <div>OK</div>, isProtected: false },
  { path: '/health-check', element: <div>OK</div>, isProtected: false },

  // Protected
  { path: '/', element: <Dashboard />, isProtected: true },
  { path: '/dashboard', element: <Dashboard />, isProtected: true },
  { path: '/test-actions', element: <TestActions />, isProtected: true },
  { path: '/test-actions/:actionId', element: <EditTestAction />, isProtected: true },
  { path: '/work-flows', element: <TestCases />, isProtected: true },
  { path: '/work-flows/:testCaseId', element: <EditTestCase />, isProtected: true },
  { path: '/test-suites', element: <TestSuites />, isProtected: true },
  { path: '/test-suites/:suiteId', element: <EditTestSuite />, isProtected: true },
  { path: '/suite-execution', element: <SuiteExecution />, isProtected: true },
  { path: '/suite-execution/:suiteId', element: <SuiteExecutionHistory/>, isProtected: true },
  { path: '/test-reports', element: <TestReports />, isProtected: true },
  { path: '/test-reports/:testCaseId', element: <TestReportsDetails />, isProtected: true },

  // 🔹 Resources (Protected)
  { path: '/global-properties', element: <GlobalProperties />, isProtected: true },

  // 🔹 Integrations (Protected; the page itself enforces admin-only)
  { path: '/delta-test', element: <DeltaTestManagement />, isProtected: true },

  // Fallback
  { path: '*', element: <NotFound /> },
];
