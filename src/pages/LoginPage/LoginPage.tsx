import { useEffect, useState } from 'react';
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
import { toast } from 'react-toastify';
import { validateToken } from '@/api/login.api';


export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const { handleLogin, loading, error } = useLogin();

  useEffect(()=>{
    async function checkAuth() {
      const token = document.cookie.split('; ').find(row => row.startsWith('Authorization='));
      const response = await validateToken(token ? token.split('=')[1] : '');
      if (response.data.isValid) {
        console.log("No auth token found");
        window.location.href = '/dashboard';
        return;
      } else {
        console.log("No valid token, stay on login page");
      }
    }
    checkAuth();
  },[]);

  const onLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
     e.preventDefault();
    console.log("onSubmit called");
    if (!email || !password) {
      console.log("Empty email or password");
      return;
    }
    try {
      const success = await handleLogin({
        email,
        password,
      });
      console.log("Login success:", success);

      if (success) {
        console.log("Navigating to dashboard");
       window.location.href = '/dashboard';
      } else {
        console.log("Login failed, not navigating");
      }
    } catch (err) {
      toast.error("Login failed. Please try again.");
    }
  };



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
          <form onSubmit={(e) => {
            onLoginSubmit(e);
          }}>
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
              // onClick={onSubmit}
              type='submit'
              disabled={loading}
            >
              {loading ? <CircularProgress size={20} /> : 'Login'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}
