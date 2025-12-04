import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  IconButton,
  Button,
  CircularProgress,
  Tabs,
  Tab,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Download as DownloadIcon,
  People as PeopleIcon,
  Groups as GroupsIcon,
  Store as StoreIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import adminReportsService from '../../services/adminReports.service';
import {
  DashboardSummary,
  UserStats,
  UserGrowthData,
  UserActivityData,
  TeamStats,
  CrewStats,
  VendorStats,
} from '../../types/admin.types';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF6B9D'];

export default function Reports() {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);

  // Dashboard Summary
  const [dashboardSummary, setDashboardSummary] = useState<DashboardSummary | null>(null);

  // User Analytics
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [userGrowth, setUserGrowth] = useState<UserGrowthData[]>([]);
  const [userActivity, setUserActivity] = useState<UserActivityData[]>([]);

  // Team/Crew Analytics
  const [teamStats, setTeamStats] = useState<TeamStats | null>(null);
  const [crewStats, setCrewStats] = useState<CrewStats | null>(null);

  // Vendor Analytics
  const [vendorStats, setVendorStats] = useState<VendorStats | null>(null);

  // Date Range Filter
  const [dateRange, setDateRange] = useState({
    start_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    checkAuth();
    loadAllData();
  }, []);

  const checkAuth = () => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/login');
      return;
    }
    const user = JSON.parse(userData);
    if (user.role !== 'admin' && user.role !== 'developer') {
      navigate('/dashboard');
    }
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadDashboardSummary(),
        loadUserStats(),
        loadUserGrowth(),
        loadUserActivity(),
        loadTeamStats(),
        loadCrewStats(),
        loadVendorStats(),
      ]);
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadDashboardSummary = async () => {
    try {
      const data = await adminReportsService.getDashboardSummary();
      setDashboardSummary(data);
    } catch (error) {
      console.error('Error loading dashboard summary:', error);
    }
  };

  const loadUserStats = async () => {
    try {
      const data = await adminReportsService.getUserStats();
      setUserStats(data);
    } catch (error) {
      console.error('Error loading user stats:', error);
    }
  };

  const loadUserGrowth = async () => {
    try {
      const data = await adminReportsService.getUserGrowth(dateRange);
      setUserGrowth(data);
    } catch (error) {
      console.error('Error loading user growth:', error);
    }
  };

  const loadUserActivity = async () => {
    try {
      const data = await adminReportsService.getUserActivity(dateRange);
      setUserActivity(data);
    } catch (error) {
      console.error('Error loading user activity:', error);
    }
  };

  const loadTeamStats = async () => {
    try {
      const data = await adminReportsService.getTeamStats();
      setTeamStats(data);
    } catch (error) {
      console.error('Error loading team stats:', error);
    }
  };

  const loadCrewStats = async () => {
    try {
      const data = await adminReportsService.getCrewStats();
      setCrewStats(data);
    } catch (error) {
      console.error('Error loading crew stats:', error);
    }
  };

  const loadVendorStats = async () => {
    try {
      const data = await adminReportsService.getVendorStats();
      setVendorStats(data);
    } catch (error) {
      console.error('Error loading vendor stats:', error);
    }
  };

  const handleDateRangeChange = () => {
    loadUserGrowth();
    loadUserActivity();
  };

  const handleExport = async (reportType: string) => {
    let data: any[] = [];
    let filename = '';

    switch (reportType) {
      case 'userGrowth':
        data = userGrowth;
        filename = 'user_growth_report.csv';
        break;
      case 'userActivity':
        data = userActivity;
        filename = 'user_activity_report.csv';
        break;
      default:
        return;
    }

    if (data.length > 0) {
      const csv = await adminReportsService.exportReportAsCSV(reportType, data);
      adminReportsService.downloadCSV(filename, csv);
    }
  };

  const StatCard = ({ title, value, icon, color }: { title: string; value: number | string; icon: React.ReactNode; color: string }) => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography color="text.secondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4">{value}</Typography>
          </Box>
          <Box
            sx={{
              backgroundColor: color,
              borderRadius: 2,
              p: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton onClick={() => navigate('/admin')} sx={{ mr: 2 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4">Reports & Analytics</Typography>
        </Box>
      </Box>

      {/* Dashboard Summary Cards */}
      {dashboardSummary && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Users"
              value={dashboardSummary.total_users}
              icon={<PeopleIcon sx={{ color: 'white' }} />}
              color="#1976d2"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Teams"
              value={dashboardSummary.total_teams}
              icon={<GroupsIcon sx={{ color: 'white' }} />}
              color="#2e7d32"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Vendors"
              value={dashboardSummary.total_vendors}
              icon={<StoreIcon sx={{ color: 'white' }} />}
              color="#ed6c02"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Active Sessions"
              value={dashboardSummary.active_sessions}
              icon={<TrendingUpIcon sx={{ color: 'white' }} />}
              color="#9c27b0"
            />
          </Grid>
        </Grid>
      )}

      {/* Date Range Filter */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <TextField
              label="Start Date"
              type="date"
              value={dateRange.start_date}
              onChange={(e) => setDateRange({ ...dateRange, start_date: e.target.value })}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              label="End Date"
              type="date"
              value={dateRange.end_date}
              onChange={(e) => setDateRange({ ...dateRange, end_date: e.target.value })}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Button variant="contained" onClick={handleDateRangeChange} fullWidth>
              Apply Filter
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ width: '100%' }}>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab label="User Analytics" />
          <Tab label="Team & Crew Stats" />
          <Tab label="Vendor Analytics" />
        </Tabs>

        {/* User Analytics Tab */}
        <TabPanel value={tabValue} index={0}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              {userStats && (
                <Grid container spacing={3} sx={{ mb: 4 }}>
                  <Grid item xs={12} md={6}>
                    <Card>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          Users by Role
                        </Typography>
                        <ResponsiveContainer width="100%" height={300}>
                          <PieChart>
                            <Pie
                              data={Object.entries(userStats.users_by_role).map(([name, value]) => ({
                                name,
                                value,
                              }))}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) => `${name}: ${percent ? (percent * 100).toFixed(0) : 0}%`}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {Object.entries(userStats.users_by_role).map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Card>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          Users by Staff Type
                        </Typography>
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart
                            data={Object.entries(userStats.users_by_staff_type || {}).map(([name, value]) => ({
                              name,
                              count: value,
                            }))}
                          >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="count" fill="#82ca9d" />
                          </BarChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              )}

              <Grid container spacing={3}>
                <Grid item xs={12} lg={6}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6">User Growth</Typography>
                        <IconButton size="small" onClick={() => handleExport('userGrowth')}>
                          <DownloadIcon />
                        </IconButton>
                      </Box>
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={userGrowth}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis yAxisId="left" />
                          <YAxis yAxisId="right" orientation="right" />
                          <Tooltip />
                          <Legend />
                          <Line
                            yAxisId="left"
                            type="monotone"
                            dataKey="new_users"
                            stroke="#8884d8"
                            name="New Users"
                          />
                          <Line
                            yAxisId="right"
                            type="monotone"
                            dataKey="total_users"
                            stroke="#82ca9d"
                            name="Total Users"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} lg={6}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6">User Activity</Typography>
                        <IconButton size="small" onClick={() => handleExport('userActivity')}>
                          <DownloadIcon />
                        </IconButton>
                      </Box>
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={userActivity}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Line type="monotone" dataKey="logins" stroke="#8884d8" name="Logins" />
                          <Line type="monotone" dataKey="active_users" stroke="#82ca9d" name="Active Users" />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </>
          )}
        </TabPanel>

        {/* Team & Crew Stats Tab */}
        <TabPanel value={tabValue} index={1}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              <Grid container spacing={3}>
                {teamStats && (
                  <>
                    <Grid item xs={12} md={6}>
                      <Card>
                        <CardContent>
                          <Typography variant="h6" gutterBottom>
                            Team Statistics
                          </Typography>
                          <Box sx={{ mt: 2 }}>
                            <Typography variant="body2" color="text.secondary">
                              Total Teams: <strong>{teamStats.total_teams}</strong>
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Active Teams: <strong>{teamStats.active_teams}</strong>
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Recruiting Teams: <strong>{teamStats.recruiting_teams}</strong>
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Average Team Size: <strong>{teamStats.average_team_size.toFixed(1)}</strong>
                            </Typography>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Card>
                        <CardContent>
                          <Typography variant="h6" gutterBottom>
                            Teams by Type
                          </Typography>
                          <ResponsiveContainer width="100%" height={250}>
                            <BarChart
                              data={Object.entries(teamStats.teams_by_type).map(([name, value]) => ({
                                name,
                                count: value,
                              }))}
                            >
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="name" />
                              <YAxis />
                              <Tooltip />
                              <Bar dataKey="count" fill="#8884d8" />
                            </BarChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Card>
                        <CardContent>
                          <Typography variant="h6" gutterBottom>
                            Teams by Category
                          </Typography>
                          <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                              <Pie
                                data={Object.entries(teamStats.teams_by_category).map(([name, value]) => ({
                                  name,
                                  value,
                                }))}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) => `${name}: ${percent ? (percent * 100).toFixed(0) : 0}%`}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="value"
                              >
                                {Object.entries(teamStats.teams_by_category).map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                              </Pie>
                              <Tooltip />
                            </PieChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>
                    </Grid>
                  </>
                )}

                {crewStats && (
                  <Grid item xs={12} md={6}>
                    <Card>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          Crew Statistics
                        </Typography>
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="body2" color="text.secondary">
                            Total Crews: <strong>{crewStats.total_crews}</strong>
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Active Crews: <strong>{crewStats.active_crews}</strong>
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Total Crew Members: <strong>{crewStats.total_crew_members}</strong>
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Average Crew Size: <strong>{crewStats.average_crew_size.toFixed(1)}</strong>
                          </Typography>
                        </Box>
                        <Box sx={{ mt: 3 }}>
                          <Typography variant="subtitle2" gutterBottom>
                            Crews by Season
                          </Typography>
                          <ResponsiveContainer width="100%" height={200}>
                            <BarChart
                              data={Object.entries(crewStats.crews_by_season).map(([name, value]) => ({
                                season: name,
                                count: value,
                              }))}
                            >
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="season" />
                              <YAxis />
                              <Tooltip />
                              <Bar dataKey="count" fill="#82ca9d" />
                            </BarChart>
                          </ResponsiveContainer>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                )}
              </Grid>
            </>
          )}
        </TabPanel>

        {/* Vendor Analytics Tab */}
        <TabPanel value={tabValue} index={2}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            vendorStats && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={6} lg={3}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Total Vendors
                      </Typography>
                      <Typography variant="h3" color="primary">
                        {vendorStats.total_vendors}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {vendorStats.active_vendors} active
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6} lg={3}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Applications
                      </Typography>
                      <Typography variant="h3" color="warning.main">
                        {vendorStats.pending_applications}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        pending review
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6} lg={3}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Booths
                      </Typography>
                      <Typography variant="h3" color="success.main">
                        {vendorStats.total_booths}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {vendorStats.vendors_with_booths} vendors assigned
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6} lg={3}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Products
                      </Typography>
                      <Typography variant="h3" color="info.main">
                        {vendorStats.total_products}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        listed products
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Application Status
                      </Typography>
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={[
                              { name: 'Approved', value: vendorStats.approved_applications },
                              { name: 'Pending', value: vendorStats.pending_applications },
                              { name: 'Rejected', value: vendorStats.rejected_applications },
                            ]}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, value }) => `${name}: ${value}`}
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            <Cell fill="#4caf50" />
                            <Cell fill="#ff9800" />
                            <Cell fill="#f44336" />
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Vendor Overview
                      </Typography>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart
                          data={[
                            { name: 'Total Vendors', value: vendorStats.total_vendors },
                            { name: 'Active', value: vendorStats.active_vendors },
                            { name: 'With Booths', value: vendorStats.vendors_with_booths },
                          ]}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="value" fill="#8884d8" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )
          )}
        </TabPanel>
      </Paper>
    </Container>
  );
}
