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
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  LocationOn as LocationOnIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import adminVendorsService from '../../services/adminVendors.service';
import {
  VendorApplication,
  VendorProfile,
  VendorBooth,
  VendorStats,
  AssignBoothInput,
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

export default function Vendors() {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  // Vendor Stats
  const [stats, setStats] = useState<VendorStats | null>(null);

  // Applications State
  const [applications, setApplications] = useState<VendorApplication[]>([]);
  const [applicationsTotal, setApplicationsTotal] = useState(0);
  const [applicationsPage, setApplicationsPage] = useState(1);
  const [applicationFilter, setApplicationFilter] = useState('pending');
  const [selectedApplication, setSelectedApplication] = useState<VendorApplication | null>(null);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [reviewNotes, setReviewNotes] = useState('');

  // Profiles State
  const [profiles, setProfiles] = useState<VendorProfile[]>([]);
  const [profilesTotal, setProfilesTotal] = useState(0);
  const [profilesPage, setProfilesPage] = useState(1);
  const [selectedProfile, setSelectedProfile] = useState<VendorProfile | null>(null);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);

  // Booth Assignment State
  const [boothDialogOpen, setBoothDialogOpen] = useState(false);
  const [boothForm, setBoothForm] = useState<AssignBoothInput>({
    vendor_id: '',
    booth_number: '',
    location: {
      type: 'Point',
      coordinates: [0, 0],
    },
    season: new Date().getFullYear(),
  });

  useEffect(() => {
    checkAuth();
    loadStats();
    loadApplications();
    loadProfiles();
  }, []);

  useEffect(() => {
    loadApplications();
  }, [applicationsPage, applicationFilter]);

  useEffect(() => {
    loadProfiles();
  }, [profilesPage]);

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
      const data = await adminVendorsService.getVendorStatistics();
      setStats(data);
    } catch (error: any) {
      console.error('Error loading vendor stats:', error);
    }
  };

  // ============================================================================
  // Applications Functions
  // ============================================================================

  const loadApplications = async () => {
    try {
      setLoading(true);
      const params = {
        status: applicationFilter || undefined,
        offset: (applicationsPage - 1) * 50,
        limit: 50,
      };
      const data = await adminVendorsService.getAllVendorApplications(params);
      setApplications(data.applications);
      setApplicationsTotal(data.total);
    } catch (error: any) {
      showSnackbar('Failed to load applications', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReviewApplication = async (status: 'approved' | 'rejected' | 'revision_requested') => {
    if (!selectedApplication) return;
    try {
      setLoading(true);
      await adminVendorsService.reviewVendorApplication(selectedApplication.id, {
        status,
        review_notes: reviewNotes,
      });
      showSnackbar(`Application ${status} successfully`, 'success');
      setReviewDialogOpen(false);
      setSelectedApplication(null);
      setReviewNotes('');
      loadApplications();
      loadStats();
    } catch (error: any) {
      showSnackbar(error.response?.data?.error?.message || 'Failed to review application', 'error');
    } finally {
      setLoading(false);
    }
  };

  const openReviewDialog = (application: VendorApplication) => {
    setSelectedApplication(application);
    setReviewNotes('');
    setReviewDialogOpen(true);
  };

  const getApplicationStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'success';
      case 'rejected':
        return 'error';
      case 'revision_requested':
        return 'warning';
      default:
        return 'default';
    }
  };

  // ============================================================================
  // Profiles Functions
  // ============================================================================

  const loadProfiles = async () => {
    try {
      setLoading(true);
      const params = {
        offset: (profilesPage - 1) * 50,
        limit: 50,
      };
      const data = await adminVendorsService.getAllVendorProfiles(params);
      setProfiles(data.profiles);
      setProfilesTotal(data.total);
    } catch (error: any) {
      showSnackbar('Failed to load vendor profiles', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVendorActive = async (profile: VendorProfile) => {
    try {
      await adminVendorsService.updateVendorProfile(profile.id, {
        is_active: !profile.is_active,
      });
      showSnackbar('Vendor status updated successfully', 'success');
      loadProfiles();
    } catch (error: any) {
      showSnackbar('Failed to update vendor status', 'error');
    }
  };

  const handleDeleteProfile = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this vendor profile?')) return;
    try {
      await adminVendorsService.deleteVendorProfile(id);
      showSnackbar('Vendor profile deleted successfully', 'success');
      loadProfiles();
      loadStats();
    } catch (error: any) {
      showSnackbar('Failed to delete vendor profile', 'error');
    }
  };

  const openProfileDialog = (profile: VendorProfile) => {
    setSelectedProfile(profile);
    setProfileDialogOpen(true);
  };

  // ============================================================================
  // Booth Assignment Functions
  // ============================================================================

  const openBoothDialog = (vendorId: string) => {
    setBoothForm({
      vendor_id: vendorId,
      booth_number: '',
      location: {
        type: 'Point',
        coordinates: [0, 0],
      },
      season: new Date().getFullYear(),
    });
    setBoothDialogOpen(true);
  };

  const handleAssignBooth = async () => {
    try {
      setLoading(true);
      await adminVendorsService.assignBooth(boothForm);
      showSnackbar('Booth assigned successfully', 'success');
      setBoothDialogOpen(false);
      loadStats();
    } catch (error: any) {
      showSnackbar(error.response?.data?.error?.message || 'Failed to assign booth', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton onClick={() => navigate('/admin')} sx={{ mr: 2 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4">Vendor Management</Typography>
        </Box>
        <IconButton onClick={() => { loadApplications(); loadProfiles(); loadStats(); }}>
          <RefreshIcon />
        </IconButton>
      </Box>

      {/* Vendor Stats Summary */}
      {stats && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Total Vendors
                </Typography>
                <Typography variant="h4">{stats.total_vendors}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {stats.active_vendors} active
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Pending Applications
                </Typography>
                <Typography variant="h4" color="warning.main">
                  {stats.pending_applications}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Assigned Booths
                </Typography>
                <Typography variant="h4" color="success.main">
                  {stats.total_booths}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Total Products
                </Typography>
                <Typography variant="h4">{stats.total_products}</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      <Paper sx={{ width: '100%' }}>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab label="Applications" />
          <Tab label="Vendor Profiles" />
        </Tabs>

        {/* Applications Tab */}
        <TabPanel value={tabValue} index={0}>
          <Box sx={{ mb: 2, display: 'flex', gap: 2 }}>
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel>Filter by Status</InputLabel>
              <Select
                value={applicationFilter}
                onChange={(e) => setApplicationFilter(e.target.value)}
                label="Filter by Status"
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="approved">Approved</MenuItem>
                <MenuItem value="rejected">Rejected</MenuItem>
                <MenuItem value="revision_requested">Revision Requested</MenuItem>
              </Select>
            </FormControl>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Business Name</TableCell>
                  <TableCell>Business Type</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Applied</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading && applications.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : applications.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      No applications found
                    </TableCell>
                  </TableRow>
                ) : (
                  applications.map((application) => (
                    <TableRow key={application.id}>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {application.business_name}
                        </Typography>
                      </TableCell>
                      <TableCell>{application.business_type}</TableCell>
                      <TableCell>{application.email}</TableCell>
                      <TableCell>
                        <Chip
                          label={application.status}
                          color={getApplicationStatusColor(application.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {format(new Date(application.created_at), 'MMM dd, yyyy')}
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => openReviewDialog(application)}
                          title="Review Application"
                        >
                          <VisibilityIcon />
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
              count={Math.ceil(applicationsTotal / 50)}
              page={applicationsPage}
              onChange={(e, page) => setApplicationsPage(page)}
              color="primary"
            />
          </Box>
        </TabPanel>

        {/* Vendor Profiles Tab */}
        <TabPanel value={tabValue} index={1}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Business Name</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading && profiles.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : profiles.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      No vendor profiles found
                    </TableCell>
                  </TableRow>
                ) : (
                  profiles.map((profile) => (
                    <TableRow key={profile.id}>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {profile.business_name}
                        </Typography>
                      </TableCell>
                      <TableCell>{profile.business_type}</TableCell>
                      <TableCell>{profile.email}</TableCell>
                      <TableCell>{profile.phone}</TableCell>
                      <TableCell>
                        <Chip
                          label={profile.is_active ? 'Active' : 'Inactive'}
                          color={profile.is_active ? 'success' : 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => openProfileDialog(profile)}
                          title="View Profile"
                        >
                          <VisibilityIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => openBoothDialog(profile.id)}
                          title="Assign Booth"
                        >
                          <LocationOnIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleToggleVendorActive(profile)}
                          title={profile.is_active ? 'Deactivate' : 'Activate'}
                        >
                          {profile.is_active ? <CancelIcon /> : <CheckCircleIcon />}
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteProfile(profile.id)}
                          title="Delete Profile"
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
              count={Math.ceil(profilesTotal / 50)}
              page={profilesPage}
              onChange={(e, page) => setProfilesPage(page)}
              color="primary"
            />
          </Box>
        </TabPanel>
      </Paper>

      {/* Review Application Dialog */}
      <Dialog open={reviewDialogOpen} onClose={() => setReviewDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Review Application</DialogTitle>
        <DialogContent>
          {selectedApplication && (
            <Box sx={{ pt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="h6">{selectedApplication.business_name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selectedApplication.business_type}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Email
                  </Typography>
                  <Typography variant="body1">{selectedApplication.email}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Phone
                  </Typography>
                  <Typography variant="body1">{selectedApplication.phone || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    Website
                  </Typography>
                  <Typography variant="body1">{selectedApplication.website || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    Description
                  </Typography>
                  <Typography variant="body1">{selectedApplication.description}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="Review Notes"
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    fullWidth
                    multiline
                    rows={4}
                    placeholder="Add notes about your decision..."
                  />
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={() => handleReviewApplication('revision_requested')}
            color="warning"
            disabled={loading}
          >
            Request Revision
          </Button>
          <Button
            onClick={() => handleReviewApplication('rejected')}
            color="error"
            disabled={loading}
          >
            Reject
          </Button>
          <Button
            onClick={() => handleReviewApplication('approved')}
            variant="contained"
            color="success"
            disabled={loading}
          >
            Approve
          </Button>
        </DialogActions>
      </Dialog>

      {/* Profile View Dialog */}
      <Dialog open={profileDialogOpen} onClose={() => setProfileDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Vendor Profile</DialogTitle>
        <DialogContent>
          {selectedProfile && (
            <Box sx={{ pt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="h6">{selectedProfile.business_name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selectedProfile.business_type}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Email
                  </Typography>
                  <Typography variant="body1">{selectedProfile.email}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Phone
                  </Typography>
                  <Typography variant="body1">{selectedProfile.phone || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    Website
                  </Typography>
                  <Typography variant="body1">{selectedProfile.website || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    Description
                  </Typography>
                  <Typography variant="body1">{selectedProfile.description}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Chip
                    label={selectedProfile.is_active ? 'Active' : 'Inactive'}
                    color={selectedProfile.is_active ? 'success' : 'default'}
                  />
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setProfileDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Booth Assignment Dialog */}
      <Dialog open={boothDialogOpen} onClose={() => setBoothDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Assign Booth</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Booth Number"
              value={boothForm.booth_number}
              onChange={(e) => setBoothForm({ ...boothForm, booth_number: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Season"
              type="number"
              value={boothForm.season}
              onChange={(e) => setBoothForm({ ...boothForm, season: Number(e.target.value) })}
              fullWidth
            />
            <TextField
              label="Latitude"
              type="number"
              value={boothForm.location.coordinates[1]}
              onChange={(e) =>
                setBoothForm({
                  ...boothForm,
                  location: {
                    ...boothForm.location,
                    coordinates: [boothForm.location.coordinates[0], Number(e.target.value)],
                  },
                })
              }
              fullWidth
            />
            <TextField
              label="Longitude"
              type="number"
              value={boothForm.location.coordinates[0]}
              onChange={(e) =>
                setBoothForm({
                  ...boothForm,
                  location: {
                    ...boothForm.location,
                    coordinates: [Number(e.target.value), boothForm.location.coordinates[1]],
                  },
                })
              }
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBoothDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleAssignBooth}
            variant="contained"
            disabled={!boothForm.booth_number || loading}
          >
            {loading ? <CircularProgress size={20} /> : 'Assign Booth'}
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
