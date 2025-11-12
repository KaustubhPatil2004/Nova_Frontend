import { ThemeProvider, CssBaseline } from '@mui/material';
import {lavenderTheme} from '@/theme/theme';
import Layout from '@/layout/Layout';
import AppRoutes from '@/routes/AppRoutes';

function App() {
  return (
    <ThemeProvider theme={lavenderTheme}>
      <CssBaseline />
      <Layout>
        <AppRoutes />
      </Layout>
    </ThemeProvider>
  );
}

export default App;
