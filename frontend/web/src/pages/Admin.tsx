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
  Alert,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Map as MapIcon,
  Settings as SettingsIcon,
  Security as SecurityIcon,
  ExitToApp as LogoutIcon,
  Group as GroupIcon,
  Store as StoreIcon,
  Article as ArticleIcon,
  Analytics as AnalyticsIcon,
  Groups as GroupsIcon,
} from '@mui/icons-material';

export default function Admin() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Check if user is logged in and has admin/developer role
    const userData = localStorage.getItem('user');
    const token = localStorage.getItem('access_token');

    if (!userData || !token) {
      navigate('/login');
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== 'admin' && parsedUser.role !== 'developer') {
      navigate('/dashboard');
      return;
    }

    setUser(parsedUser);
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
        <Box>
          <Typography variant="h4" component="h1">
            Admin Dashboard
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Logged in as: {user.email} ({user.role})
          </Typography>
        </Box>
        <Button
          variant="outlined"
          color="secondary"
          startIcon={<LogoutIcon />}
          onClick={handleLogout}
        >
          Logout
        </Button>
      </Box>

      <Alert severity="info" sx={{ mb: 3 }}>
        Welcome to the OCF Adventure Guide Admin Dashboard. Manage teams, crews, users, vendors, and system settings from here.
      </Alert>

      <Grid container spacing={3}>
        {/* Team Management - NEW */}
        <Grid item xs={12} md={6} lg={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <GroupIcon sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
                <Typography variant="h6">Team Management</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Manage teams, assign team leads, and organize crew hierarchies.
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" onClick={() => navigate('/teams')}>
                Manage Teams
              </Button>
            </CardActions>
          </Card>
        </Grid>

        <Grid item xs={12} md={6} lg={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <PeopleIcon sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
                <Typography variant="h6">User Management</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Manage user accounts, roles, and permissions. Review and approve registrations.
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" onClick={() => navigate('/admin/users')}>
                Manage Users
              </Button>
            </CardActions>
          </Card>
        </Grid>

        <Grid item xs={12} md={6} lg={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <MapIcon sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
                <Typography variant="h6">Map Management</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Configure map layers, update vendor locations, and manage points of interest.
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" onClick={() => navigate('/map')}>
                View Map
              </Button>
            </CardActions>
          </Card>
        </Grid>

        <Grid item xs={12} md={6} lg={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <GroupsIcon sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
                <Typography variant="h6">Crew Management</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Manage crews, review applications, and assign crew leaders.
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" onClick={() => navigate('/crews')}>
                Manage Crews
              </Button>
            </CardActions>
          </Card>
        </Grid>

        {/* Vendor Management - NEW */}
        <Grid item xs={12} md={6} lg={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <StoreIcon sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
                <Typography variant="h6">Vendor Management</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Manage vendor booths, approve applications, and update vendor information.
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" onClick={() => navigate('/admin/vendors')}>
                Manage Vendors
              </Button>
            </CardActions>
          </Card>
        </Grid>

        {/* Content Management - NEW */}
        <Grid item xs={12} md={6} lg={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <ArticleIcon sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
                <Typography variant="h6">Content Management</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Manage announcements, FAQs, and points of interest.
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" onClick={() => navigate('/admin/content')}>
                Manage Content
              </Button>
            </CardActions>
          </Card>
        </Grid>

        {/* Reports & Analytics - NEW */}
        <Grid item xs={12} md={6} lg={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <AnalyticsIcon sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
                <Typography variant="h6">Reports & Analytics</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                View user statistics, crew activity reports, and system metrics.
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" onClick={() => navigate('/admin/reports')}>
                View Reports
              </Button>
            </CardActions>
          </Card>
        </Grid>

        <Grid item xs={12} md={6} lg={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <SecurityIcon sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
                <Typography variant="h6">Security Settings</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Configure authentication settings, manage API keys, and review security logs.
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" onClick={() => navigate('/admin/security')}>
                Security Settings
              </Button>
            </CardActions>
          </Card>
        </Grid>

        <Grid item xs={12} md={6} lg={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <SettingsIcon sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
                <Typography variant="h6">System Settings</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Configure system-wide settings, manage notifications, and customize the application.
              </Typography>
            </CardContent>
            <CardActions>
              <Button size="small" onClick={() => navigate('/admin/settings')}>
                System Settings
              </Button>
            </CardActions>
          </Card>
        </Grid>
      </Grid>

      {user.role === 'developer' && (
        <Paper elevation={3} sx={{ p: 3, mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            Developer Tools
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            As a developer, you have access to additional tools and debugging features.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Button
              variant="outlined"
              size="small"
              onClick={() => window.open('http://localhost:4000/graphql', '_blank')}
            >
              GraphQL Playground
            </Button>
            <Button
              variant="outlined"
              size="small"
              onClick={() => navigate('/admin/api-docs')}
            >
              API Documentation
            </Button>
            <Button
              variant="outlined"
              size="small"
              onClick={() => navigate('/admin/database')}
            >
              Database Manager
            </Button>
            <Button
              variant="outlined"
              size="small"
              onClick={() => navigate('/admin/scraper')}
            >
              Vendor Scraper
            </Button>
          </Box>
        </Paper>
      )}
    </Container>
  );
}