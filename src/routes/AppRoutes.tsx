import { BrowserRouter, Routes, Route } from 'react-router-dom';
import NotFound from '@/pages/NotFound';
import Home from '@/pages/Home/Home';

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
