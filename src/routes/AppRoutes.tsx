import { Routes, Route } from 'react-router-dom';
import NotFound from '@/pages/NotFound';
import Dashboard from '@/pages/Dashboard/Dashboard';
import TestActions from '@/pages/TestActions/TestActions';
import TestCases from '@/pages/TestCases/TestCases';
import TestSuites from '@/pages/TestSuites/TestSuites';
import TestExecution from '@/pages/TestExecution/TestExecution';
import TestReports from '@/pages/TestReports/TestReports';
import EditTestAction from '@/pages/TestActions/EditTestAction';
import EditTestCase from '@/pages/TestCases/EditTestCase';
import TestReportsDetails from '@/pages/TestReports/TestReportsDetails';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/health-check" element={< div>OK</div>} />
      <Route path="/health" element={< div>OK</div>} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/test-actions" element={<TestActions />} />
      <Route path="/test-actions/:actionId" element={<EditTestAction />} />
      <Route path="/test-cases" element={<TestCases />} />
      <Route path="/test-cases/:testCaseId" element={<EditTestCase />} />
      <Route path="/test-suites" element={<TestSuites />} />
      <Route path="/test-execution" element={<TestExecution />} />
      <Route path="/test-reports" element={<TestReports />} />
      <Route path="/test-reports/:testCaseId" element={<TestReportsDetails />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
