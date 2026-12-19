import { ThemeProvider, CssBaseline } from "@mui/material";
import { blueTheme } from "@/theme/theme";
import Layout from "@/layout/Layout";
import AppRoutes from "@/routes/AppRoutes";
import { ToastContainer } from "react-toastify";
import { useLocation } from "react-router-dom";

function App() {
  const location = useLocation();
  // List of routes that should NOT have sidebar/layout
  const noLayoutRoutes = ["/login", "/forgot-password", "/reset-password", "/health", "/health-check"];
  const isNoLayout = noLayoutRoutes.includes(location.pathname);

  return (
    <ThemeProvider theme={blueTheme}>
      <CssBaseline />
      {isNoLayout ? (
        <>
          <AppRoutes />
          <ToastContainer />
        </>
      ) : (
        <Layout>
          <AppRoutes />
          <ToastContainer />
        </Layout>
      )}
    </ThemeProvider>
  );
}

export default App;
