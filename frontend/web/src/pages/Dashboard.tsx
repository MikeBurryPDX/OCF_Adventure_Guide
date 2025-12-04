import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
} from '@mui/material';
import {
  Map as MapIcon,
  Group as GroupIcon,
  Person as PersonIcon,
  ExitToApp as LogoutIcon,
} from '@mui/icons-material';

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem('user');
    const token = localStorage.getItem('access_token');

    if (!userData || !token) {
      navigate('/login');
      return;
    }

    setUser(JSON.parse(userData));
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
        <Typography variant="h4" component="h1">
          Welcome, {user.display_name || user.first_name || user.email}!
        </Typography>
        <Button
          variant="outlined"
          color="secondary"
          startIcon={<LogoutIcon />}
          onClick={handleLogout}
        >
          Logout
        </Button>
      </Box>

      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Your Profile
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography color="text.secondary">Email:</Typography>
            <Typography>{user.email}</Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography color="text.secondary">Role:</Typography>
            <Typography sx={{ textTransform: 'capitalize' }}>{user.role}</Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography color="text.secondary">Username:</Typography>
            <Typography>{user.username}</Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography color="text.secondary">Email Verified:</Typography>
            <Typography>{user.email_verified ? 'Yes' : 'No'}</Typography>
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <MapIcon sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
                <Typography variant="h6">Interactive Map</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Explore the fairgrounds with our interactive map. Find vendors, stages, and facilities.
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" onClick={() => navigate('/map')}>
                View Map
              </Button>
            </CardActions>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <GroupIcon sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
                <Typography variant="h6">Crews</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                View available crews and manage your crew memberships.
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" disabled>
                Coming Soon
              </Button>
            </CardActions>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <PersonIcon sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
                <Typography variant="h6">Profile Settings</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Update your profile information and privacy settings.
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" disabled>
                Coming Soon
              </Button>
            </CardActions>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}