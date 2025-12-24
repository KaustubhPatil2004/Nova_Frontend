import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
  Alert,
  CircularProgress
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';

import { useLogin } from "@/hooks/useLogin";


export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);

  const { handleLogin, loading, error } = useLogin();

const onSubmit = async () => {
    if (!email || !password) {
      return;
    }
  const success = await handleLogin({
    email,
    password,
  });
  console.log("Login success:", success);

  if (success) {
    window.location.href = "/dashboard";
  }
};

//   const handleLogin = async () => {

//     try {
//       setLoading(true);
//       setError(null);
        
//       useLogin();
      

//       // TEMP success flow
//       localStorage.setItem('auth', 'true');
//       window.location.href = '/dashboard';

//     } catch (err) {
//       setError('Invalid credentials');
//     } finally {
//       setLoading(false);
//     }
//   };

  return (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f4f6f8',
      }}
    >
      <Card sx={{ width: 360 }}>
        <CardContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 2 }}>
            <LockOutlinedIcon color="primary" sx={{ fontSize: 40 }} />
            <Typography variant="h5" sx={{ mt: 1 }}>
              Sign In
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <TextField
            label="Email"
            type="email"
            fullWidth
            size="small"
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <TextField
            label="Password"
            type="password"
            fullWidth
            size="small"
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button
            fullWidth
            variant="contained"
            sx={{ mt: 2 }}
            onClick={onSubmit}
            disabled={loading}
          >
            {loading ? <CircularProgress size={20} /> : 'Login'}
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
}
