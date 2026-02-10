import { createTheme } from "@mui/material/styles";

const blueTheme = createTheme({
  palette: {
    primary: {
      main: "#005DAC",
      dark: "#004377",
      light: "#3383c6",
      contrastText: "#fff",
    },
    secondary: {
      main: "#00B4D8",
      dark: "#0077a8",
      light: "#62e6ff",
      contrastText: "#fff",
    },
    background: {
      default: "#f4f8fb",
      paper: "#fff",
    },
    text: {
      primary: "#1a202c",
      secondary: "#4a5568",
    },
  },
  typography: {
    fontFamily: "Inter, Roboto, Helvetica, Arial, sans-serif",
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          textTransform: "none",
          fontWeight: 600,
        },
        contained: {
          background: "linear-gradient(90deg, #005DAC 0%, #3383c6 100%)",
          color: "#fff",
          "&:hover": {
            background: "linear-gradient(90deg, #004377 0%, #005DAC 100%)",
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 10,
            backgroundColor: "#f4f8fb",
            "& fieldset": {
              borderColor: "#b3c6d9",
            },
            "&:hover fieldset": {
              borderColor: "#005DAC",
            },
            "&.Mui-focused fieldset": {
              borderColor: "#005DAC",
            },
          },
        },
      },
    },
  },
});

export { blueTheme };
