import { Box, Typography, Button, Card, CardContent } from '@mui/material';
import { Home, ArrowBack, ErrorOutline } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';

export default function NotFound() {
  const navigate = useNavigate();
  const theme = useTheme();

  const handleGoHome = () => {
    navigate('/dashboard');
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <Box 
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: { xs: 'calc(100vh - 56px)', md: '100vh' }, // Account for mobile app bar
        background: `linear-gradient(135deg, ${theme.palette.background.default} 0%, ${theme.palette.grey[100]} 100%)`,
        p: { xs: 2, sm: 3, md: 4 }, // Responsive padding
      }}
    >
      <Card 
        sx={{ 
          maxWidth: { xs: '100%', sm: 450, md: 500 }, 
          width: '100%',
          textAlign: 'center',
          boxShadow: { xs: theme.shadows[4], md: theme.shadows[8] }, // Smaller shadow on mobile
          borderRadius: { xs: 2, md: 3 }, // Smaller radius on mobile
          mx: { xs: 1, sm: 2 }, // Side margins on mobile
        }}
      >
        <CardContent sx={{ p: { xs: 3, sm: 4, md: 5 } }}> {/* Responsive padding */}
          {/* Error Icon */}
          <ErrorOutline 
            sx={{ 
              fontSize: { xs: 60, sm: 70, md: 80 }, // Responsive icon size
              color: theme.palette.primary.main,
              mb: { xs: 1.5, md: 2 }, // Responsive margin
              opacity: 0.8,
            }} 
          />

          {/* 404 Title */}
          <Typography 
            variant="h1" 
            sx={{
              fontSize: { xs: '3rem', sm: '4rem', md: '5rem', lg: '6rem' }, // More responsive sizes
              fontWeight: 700,
              color: theme.palette.primary.main,
              mb: { xs: 0.5, md: 1 }, // Responsive margin
              background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              lineHeight: 1,
            }}
          >
            404
          </Typography>

          {/* Main Message */}
          <Typography 
            variant="h4" 
            sx={{
              fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2rem' }, // Responsive font size
              mb: { xs: 1.5, md: 2 }, // Responsive margin
              fontWeight: 500,
              color: theme.palette.text.primary,
            }}
          >
            Page Not Found
          </Typography>

          {/* Description */}
          <Typography 
            variant="body1" 
            sx={{
              fontSize: { xs: '0.9rem', sm: '1rem' }, // Responsive font size
              mb: { xs: 3, md: 4 }, // Responsive margin
              color: theme.palette.text.secondary,
              lineHeight: 1.6,
              px: { xs: 1, sm: 2 }, // Responsive horizontal padding
            }}
          >
            Oops! The page you're looking for doesn't exist. It might have been moved, deleted, or you entered the wrong URL.
          </Typography>

          {/* Action Buttons */}
          <Box sx={{ 
            display: 'flex', 
            gap: { xs: 1.5, sm: 2 }, // Responsive gap
            justifyContent: 'center', 
            flexDirection: { xs: 'column', sm: 'row' }, // Stack on mobile, row on larger screens
            alignItems: 'center',
            width: '100%',
          }}>
            <Button
              variant="contained"
              startIcon={<Home />}
              onClick={handleGoHome}
              sx={{
                px: { xs: 2.5, sm: 3 }, // Responsive padding
                py: { xs: 1.2, sm: 1.5 }, // Responsive padding
                borderRadius: { xs: 1.5, sm: 2 }, // Responsive border radius
                textTransform: 'none',
                fontWeight: 600,
                minWidth: { xs: 200, sm: 140 }, // Full width on mobile
                width: { xs: '100%', sm: 'auto' }, // Full width on mobile
                fontSize: { xs: '0.9rem', sm: '1rem' }, // Responsive font size
              }}
            >
              Go to Dashboard
            </Button>
            
            <Button
              variant="outlined"
              startIcon={<ArrowBack />}
              onClick={handleGoBack}
              sx={{
                px: { xs: 2.5, sm: 3 }, // Responsive padding
                py: { xs: 1.2, sm: 1.5 }, // Responsive padding
                borderRadius: { xs: 1.5, sm: 2 }, // Responsive border radius
                textTransform: 'none',
                fontWeight: 600,
                minWidth: { xs: 200, sm: 140 }, // Full width on mobile
                width: { xs: '100%', sm: 'auto' }, // Full width on mobile
                fontSize: { xs: '0.9rem', sm: '1rem' }, // Responsive font size
              }}
            >
              Go Back
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Footer Text */}
      <Typography 
        variant="caption" 
        sx={{
          mt: { xs: 2, md: 3 }, // Responsive margin
          color: theme.palette.text.disabled,
          textAlign: 'center',
          fontSize: { xs: '0.75rem', sm: '0.8rem' }, // Responsive font size
          px: { xs: 2, sm: 0 }, // Padding on mobile
          maxWidth: '90%', // Prevent text from touching edges
        }}
      >
        If you believe this is an error, please contact support.
      </Typography>
    </Box>
  );
}
