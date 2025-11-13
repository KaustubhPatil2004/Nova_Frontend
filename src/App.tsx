import { ThemeProvider, CssBaseline } from '@mui/material';
import { BrowserRouter } from 'react-router-dom';
import {lavenderTheme} from '@/theme/theme';
import Layout from '@/layout/Layout';
import AppRoutes from '@/routes/AppRoutes';
import { ToastContainer } from 'react-toastify';

function App() {
  return (
    <ThemeProvider theme={lavenderTheme}>
      <CssBaseline />
      <BrowserRouter>
        <Layout>
          <AppRoutes />
          <ToastContainer />
        </Layout>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
