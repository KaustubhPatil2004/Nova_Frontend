import { Routes, Route, Navigate } from 'react-router-dom';

// Pages
import Login from '@/pages/LoginPage/LoginPage';
import NotFound from '@/pages/NotFound';
import Dashboard from '@/pages/Dashboard/Dashboard';
import TestActions from '@/pages/TestActions/TestActions';
import EditTestAction from '@/pages/TestActions/EditTestAction';
import TestCases from '@/pages/TestCases/TestCases';
import EditTestCase from '@/pages/TestCases/EditTestCase';
import TestSuites from '@/pages/TestSuites/TestSuites';
import TestExecution from '@/pages/TestExecution/TestExecution';
import TestReports from '@/pages/TestReports/TestReports';
import TestReportsDetails from '@/pages/TestReports/TestReportsDetails';
import { JSX } from 'react';
import GlobalProperties from '@/pages/Resources/GlobalProperties';

/* ------------------------------------------------------------------ */
/* 🔹 Cookie-based auth check */
/* ------------------------------------------------------------------ */
const getAuthTokenFromCookie = (): string | null => {
  const cookies = document.cookie.split(';');

  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=');
    if (name === 'Authorization' && value) {
      return value;
    }
  }
  return null;
};

const isAuthenticated = () => {
  return Boolean(getAuthTokenFromCookie());
};

/* ------------------------------------------------------------------ */
/* 🔹 Route configuration */
/* ------------------------------------------------------------------ */
interface AppRoute {
  path: string;
  element: JSX.Element;
  isProtected?: boolean;
}

const routes: AppRoute[] = [
  // Public routes
  { path: '/login', element: <Login /> },
  { path: '/health', element: <div>OK</div> },
  { path: '/health-check', element: <div>OK</div> },

  // Protected routes
  { path: '/', element: <Dashboard />, isProtected: true },
  { path: '/dashboard', element: <Dashboard />, isProtected: true },
  { path: '/test-actions', element: <TestActions />, isProtected: true },
  { path: '/test-actions/:actionId', element: <EditTestAction />, isProtected: true },
  { path: '/test-cases', element: <TestCases />, isProtected: true },
  { path: '/test-cases/:testCaseId', element: <EditTestCase />, isProtected: true },
  { path: '/test-suites', element: <TestSuites />, isProtected: true },
  { path: '/test-execution', element: <TestExecution />, isProtected: true },
  { path: '/test-reports', element: <TestReports />, isProtected: true },
  { path: '/test-reports/:testCaseId', element: <TestReportsDetails />, isProtected: true },
  { path: '/global-properties', element: <GlobalProperties />, isProtected: true },

  // Fallback
  { path: '*', element: <NotFound /> },
];

/* ------------------------------------------------------------------ */
/* 🔹 App Routes */
/* ------------------------------------------------------------------ */
export default function AppRoutes() {
  return (
    <Routes>
      {routes.map((route) => {
        const element = route.isProtected && !isAuthenticated()
          ? <Navigate to="/login" replace />
          : route.element;

        return (
          <Route
            key={route.path}
            path={route.path}
            element={element}
          />
        );
      })}
    </Routes>
  );
}
