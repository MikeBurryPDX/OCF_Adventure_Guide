import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Tabs,
  Tab,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Grid,
  Card,
  CardContent,
  Alert,
  Snackbar,
  Pagination,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Refresh as RefreshIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Edit as EditIcon,
  CheckCircle as CheckCircleIcon,
  Block as BlockIcon,
  LockOpen as LockOpenIcon,
  VpnKey as VpnKeyIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import adminSecurityService from '../../services/adminSecurity.service';
import {
  SecurityLog,
  SecurityIncident,
  CreateSecurityIncidentInput,
  UpdateSecurityIncidentInput,
  ActiveSession,
  SecurityStats,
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

export default function Security() {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  // Security Stats
  const [stats, setStats] = useState<SecurityStats | null>(null);

  // Security Logs State
  const [logs, setLogs] = useState<SecurityLog[]>([]);
  const [logsTotal, setLogsTotal] = useState(0);
  const [logsPage, setLogsPage] = useState(1);
  const [logsFilter, setLogsFilter] = useState({
    severity: '',
    event_type: '',
    limit: 50,
  });

  // Security Incidents State
  const [incidents, setIncidents] = useState<SecurityIncident[]>([]);
  const [incidentsTotal, setIncidentsTotal] = useState(0);
  const [incidentsPage, setIncidentsPage] = useState(1);
  const [incidentDialogOpen, setIncidentDialogOpen] = useState(false);
  const [editingIncident, setEditingIncident] = useState<SecurityIncident | null>(null);
  const [incidentForm, setIncidentForm] = useState<CreateSecurityIncidentInput>({
    title: '',
    description: '',
    severity: 'low',
    category: 'general',
  });
  const [incidentsFilter, setIncidentsFilter] = useState({
    status: '',
    severity: '',
    limit: 50,
  });

  // Active Sessions State
  const [sessions, setSessions] = useState<ActiveSession[]>([]);
  const [sessionsTotal, setSessionsTotal] = useState(0);
  const [sessionsPage, setSessionsPage] = useState(1);

  useEffect(() => {
    checkAuth();
    loadStats();
    loadLogs();
    loadIncidents();
    loadSessions();
  }, []);

  useEffect(() => {
    loadLogs();
  }, [logsPage, logsFilter]);

  useEffect(() => {
    loadIncidents();
  }, [incidentsPage, incidentsFilter]);

  useEffect(() => {
    loadSessions();
  }, [sessionsPage]);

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

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  const loadStats = async () => {
    try {
      const data = await adminSecurityService.getSecurityStats();
      setStats(data);
    } catch (error: any) {
      console.error('Error loading security stats:', error);
    }
  };

  // ============================================================================
  // Security Logs Functions
  // ============================================================================

  const loadLogs = async () => {
    try {
      setLoading(true);
      const params = {
        ...logsFilter,
        offset: (logsPage - 1) * logsFilter.limit,
      };
      const data = await adminSecurityService.getSecurityLogs(params);
      setLogs(data.logs);
      setLogsTotal(data.total);
    } catch (error: any) {
      showSnackbar('Failed to load security logs', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'error';
      case 'error':
        return 'error';
      case 'warning':
        return 'warning';
      default:
        return 'info';
    }
  };

  // ============================================================================
  // Security Incidents Functions
  // ============================================================================

  const loadIncidents = async () => {
    try {
      setLoading(true);
      const params = {
        ...incidentsFilter,
        offset: (incidentsPage - 1) * incidentsFilter.limit,
      };
      const data = await adminSecurityService.getSecurityIncidents(params);
      setIncidents(data.incidents);
      setIncidentsTotal(data.total);
    } catch (error: any) {
      showSnackbar('Failed to load security incidents', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleIncidentSubmit = async () => {
    try {
      setLoading(true);
      if (editingIncident) {
        await adminSecurityService.updateSecurityIncident(editingIncident.id, incidentForm as UpdateSecurityIncidentInput);
        showSnackbar('Incident updated successfully', 'success');
      } else {
        await adminSecurityService.createSecurityIncident(incidentForm);
        showSnackbar('Incident created successfully', 'success');
      }
      setIncidentDialogOpen(false);
      resetIncidentForm();
      loadIncidents();
      loadStats();
    } catch (error: any) {
      showSnackbar(error.response?.data?.error?.message || 'Failed to save incident', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResolveIncident = async (id: string) => {
    try {
      await adminSecurityService.resolveSecurityIncident(id);
      showSnackbar('Incident resolved successfully', 'success');
      loadIncidents();
      loadStats();
    } catch (error: any) {
      showSnackbar('Failed to resolve incident', 'error');
    }
  };

  const handleDeleteIncident = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this incident?')) return;
    try {
      await adminSecurityService.deleteSecurityIncident(id);
      showSnackbar('Incident deleted successfully', 'success');
      loadIncidents();
      loadStats();
    } catch (error: any) {
      showSnackbar('Failed to delete incident', 'error');
    }
  };

  const openIncidentDialog = (incident?: SecurityIncident) => {
    if (incident) {
      setEditingIncident(incident);
      setIncidentForm({
        title: incident.title,
        description: incident.description,
        severity: incident.severity,
        category: incident.category,
        affected_user_id: incident.affected_user_id,
        assigned_to: incident.assigned_to,
      });
    } else {
      resetIncidentForm();
    }
    setIncidentDialogOpen(true);
  };

  const resetIncidentForm = () => {
    setEditingIncident(null);
    setIncidentForm({
      title: '',
      description: '',
      severity: 'low',
      category: 'general',
    });
  };

  const getIncidentStatusColor = (status: string) => {
    switch (status) {
      case 'resolved':
        return 'success';
      case 'investigating':
        return 'warning';
      case 'closed':
        return 'default';
      default:
        return 'error';
    }
  };

  // ============================================================================
  // Active Sessions Functions
  // ============================================================================

  const loadSessions = async () => {
    try {
      setLoading(true);
      const params = {
        offset: (sessionsPage - 1) * 50,
        limit: 50,
      };
      const data = await adminSecurityService.getActiveSessions(params);
      setSessions(data.sessions);
      setSessionsTotal(data.total);
    } catch (error: any) {
      showSnackbar('Failed to load active sessions', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    if (!window.confirm('Are you sure you want to revoke this session?')) return;
    try {
      await adminSecurityService.revokeSession(sessionId);
      showSnackbar('Session revoked successfully', 'success');
      loadSessions();
      loadStats();
    } catch (error: any) {
      showSnackbar('Failed to revoke session', 'error');
    }
  };

  const handleRevokeAllUserSessions = async (userId: string, userEmail: string) => {
    if (!window.confirm(`Are you sure you want to revoke all sessions for ${userEmail}?`)) return;
    try {
      await adminSecurityService.revokeAllUserSessions(userId);
      showSnackbar('All user sessions revoked successfully', 'success');
      loadSessions();
      loadStats();
    } catch (error: any) {
      showSnackbar('Failed to revoke user sessions', 'error');
    }
  };

  const handleLockAccount = async (userId: string, userEmail: string) => {
    const reason = window.prompt(`Enter reason for locking ${userEmail}'s account:`);
    if (!reason) return;
    try {
      await adminSecurityService.lockUserAccount(userId, reason);
      showSnackbar('Account locked successfully', 'success');
      loadSessions();
    } catch (error: any) {
      showSnackbar('Failed to lock account', 'error');
    }
  };

  const handleUnlockAccount = async (userId: string, userEmail: string) => {
    if (!window.confirm(`Are you sure you want to unlock ${userEmail}'s account?`)) return;
    try {
      await adminSecurityService.unlockUserAccount(userId);
      showSnackbar('Account unlocked successfully', 'success');
      loadSessions();
    } catch (error: any) {
      showSnackbar('Failed to unlock account', 'error');
    }
  };

  const handleResetPassword = async (userId: string, userEmail: string) => {
    if (!window.confirm(`Are you sure you want to reset password for ${userEmail}?`)) return;
    try {
      const result = await adminSecurityService.resetUserPassword(userId);
      alert(`Temporary password: ${result.temporary_password}\n\nPlease share this with the user securely.`);
      showSnackbar('Password reset successfully', 'success');
    } catch (error: any) {
      showSnackbar('Failed to reset password', 'error');
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton onClick={() => navigate('/admin')} sx={{ mr: 2 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4">Security Management</Typography>
        </Box>
        <IconButton onClick={() => { loadLogs(); loadIncidents(); loadSessions(); loadStats(); }}>
          <RefreshIcon />
        </IconButton>
      </Box>

      {/* Security Stats Summary */}
      {stats && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Total Logs
                </Typography>
                <Typography variant="h4">{stats.total_logs}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Failed Logins (24h)
                </Typography>
                <Typography variant="h4" color="error">
                  {stats.failed_login_attempts_24h}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Active Incidents
                </Typography>
                <Typography variant="h4" color="warning.main">
                  {stats.active_incidents}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Suspicious IPs
                </Typography>
                <Typography variant="h4" color="error">
                  {stats.suspicious_ips_count}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      <Paper sx={{ width: '100%' }}>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab label="Security Logs" />
          <Tab label="Incidents" />
          <Tab label="Active Sessions" />
        </Tabs>

        {/* Security Logs Tab */}
        <TabPanel value={tabValue} index={0}>
          <Box sx={{ mb: 2, display: 'flex', gap: 2 }}>
            <FormControl sx={{ minWidth: 150 }}>
              <InputLabel>Severity</InputLabel>
              <Select
                value={logsFilter.severity}
                onChange={(e) => setLogsFilter({ ...logsFilter, severity: e.target.value })}
                label="Severity"
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="info">Info</MenuItem>
                <MenuItem value="warning">Warning</MenuItem>
                <MenuItem value="error">Error</MenuItem>
                <MenuItem value="critical">Critical</MenuItem>
              </Select>
            </FormControl>
            <Button variant="outlined" onClick={loadLogs} startIcon={<RefreshIcon />}>
              Refresh
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Timestamp</TableCell>
                  <TableCell>Severity</TableCell>
                  <TableCell>Event Type</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>IP Address</TableCell>
                  <TableCell>User</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading && logs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : logs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      No logs found
                    </TableCell>
                  </TableRow>
                ) : (
                  logs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>
                        <Typography variant="body2">
                          {format(new Date(log.created_at), 'MMM dd, yyyy HH:mm:ss')}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={log.severity} color={getSeverityColor(log.severity)} size="small" />
                      </TableCell>
                      <TableCell>{log.event_type}</TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ maxWidth: 300 }}>
                          {log.description}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontFamily="monospace">
                          {log.ip_address || 'N/A'}
                        </Typography>
                      </TableCell>
                      <TableCell>{log.user_id || 'N/A'}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
            <Pagination
              count={Math.ceil(logsTotal / logsFilter.limit)}
              page={logsPage}
              onChange={(e, page) => setLogsPage(page)}
              color="primary"
            />
          </Box>
        </TabPanel>

        {/* Security Incidents Tab */}
        <TabPanel value={tabValue} index={1}>
          <Box sx={{ mb: 2, display: 'flex', gap: 2 }}>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => openIncidentDialog()}>
              Create Incident
            </Button>
            <FormControl sx={{ minWidth: 150 }}>
              <InputLabel>Status</InputLabel>
              <Select
                value={incidentsFilter.status}
                onChange={(e) => setIncidentsFilter({ ...incidentsFilter, status: e.target.value })}
                label="Status"
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="open">Open</MenuItem>
                <MenuItem value="investigating">Investigating</MenuItem>
                <MenuItem value="resolved">Resolved</MenuItem>
                <MenuItem value="closed">Closed</MenuItem>
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: 150 }}>
              <InputLabel>Severity</InputLabel>
              <Select
                value={incidentsFilter.severity}
                onChange={(e) => setIncidentsFilter({ ...incidentsFilter, severity: e.target.value })}
                label="Severity"
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="low">Low</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="high">High</MenuItem>
                <MenuItem value="critical">Critical</MenuItem>
              </Select>
            </FormControl>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Title</TableCell>
                  <TableCell>Severity</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading && incidents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : incidents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      No incidents found
                    </TableCell>
                  </TableRow>
                ) : (
                  incidents.map((incident) => (
                    <TableRow key={incident.id}>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {incident.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {incident.description}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={incident.severity} color={getSeverityColor(incident.severity)} size="small" />
                      </TableCell>
                      <TableCell>
                        <Chip label={incident.status} color={getIncidentStatusColor(incident.status)} size="small" />
                      </TableCell>
                      <TableCell>{incident.category}</TableCell>
                      <TableCell>
                        {format(new Date(incident.created_at), 'MMM dd, yyyy')}
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" onClick={() => openIncidentDialog(incident)}>
                          <EditIcon />
                        </IconButton>
                        {incident.status !== 'resolved' && (
                          <IconButton
                            size="small"
                            color="success"
                            onClick={() => handleResolveIncident(incident.id)}
                          >
                            <CheckCircleIcon />
                          </IconButton>
                        )}
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteIncident(incident.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
            <Pagination
              count={Math.ceil(incidentsTotal / incidentsFilter.limit)}
              page={incidentsPage}
              onChange={(e, page) => setIncidentsPage(page)}
              color="primary"
            />
          </Box>
        </TabPanel>

        {/* Active Sessions Tab */}
        <TabPanel value={tabValue} index={2}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>User</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>IP Address</TableCell>
                  <TableCell>Last Activity</TableCell>
                  <TableCell>Expires</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading && sessions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : sessions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      No active sessions
                    </TableCell>
                  </TableRow>
                ) : (
                  sessions.map((session) => (
                    <TableRow key={session.id}>
                      <TableCell>{session.user_email}</TableCell>
                      <TableCell>
                        <Chip label={session.user_role} size="small" color="primary" />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontFamily="monospace">
                          {session.ip_address}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {format(new Date(session.last_activity), 'MMM dd, HH:mm')}
                      </TableCell>
                      <TableCell>
                        {format(new Date(session.expires_at), 'MMM dd, HH:mm')}
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleRevokeSession(session.id)}
                          title="Revoke Session"
                        >
                          <DeleteIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="warning"
                          onClick={() => handleRevokeAllUserSessions(session.user_id, session.user_email)}
                          title="Revoke All User Sessions"
                        >
                          <BlockIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleLockAccount(session.user_id, session.user_email)}
                          title="Lock Account"
                        >
                          <BlockIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleResetPassword(session.user_id, session.user_email)}
                          title="Reset Password"
                        >
                          <VpnKeyIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
            <Pagination
              count={Math.ceil(sessionsTotal / 50)}
              page={sessionsPage}
              onChange={(e, page) => setSessionsPage(page)}
              color="primary"
            />
          </Box>
        </TabPanel>
      </Paper>

      {/* Incident Dialog */}
      <Dialog open={incidentDialogOpen} onClose={() => setIncidentDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingIncident ? 'Edit Incident' : 'Create Incident'}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Title"
              value={incidentForm.title}
              onChange={(e) => setIncidentForm({ ...incidentForm, title: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Description"
              value={incidentForm.description}
              onChange={(e) => setIncidentForm({ ...incidentForm, description: e.target.value })}
              fullWidth
              required
              multiline
              rows={4}
            />
            <FormControl fullWidth>
              <InputLabel>Severity</InputLabel>
              <Select
                value={incidentForm.severity}
                onChange={(e) => setIncidentForm({ ...incidentForm, severity: e.target.value as any })}
                label="Severity"
              >
                <MenuItem value="low">Low</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="high">High</MenuItem>
                <MenuItem value="critical">Critical</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Category"
              value={incidentForm.category}
              onChange={(e) => setIncidentForm({ ...incidentForm, category: e.target.value })}
              fullWidth
            />
            <TextField
              label="Affected User ID (optional)"
              value={incidentForm.affected_user_id || ''}
              onChange={(e) => setIncidentForm({ ...incidentForm, affected_user_id: e.target.value })}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIncidentDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleIncidentSubmit}
            variant="contained"
            disabled={!incidentForm.title || !incidentForm.description || loading}
          >
            {loading ? <CircularProgress size={20} /> : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}
