import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Button,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  Tabs,
  Tab,
  Badge,
  Grid,
  Card,
  CardContent,
  Avatar,
  Tooltip,
  CircularProgress,
  FormControlLabel,
  Switch,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  Person as PersonIcon,
  Security as SecurityIcon,
  Verified as VerifiedIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  Group as GroupIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface User {
  id: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  display_name: string;
  role: string;
  email_verified: boolean;
  phone?: string;
  created_at: string;
  last_login?: string;
  staff_type?: string;
  crew_memberships?: any[];
}

interface ApprovalRequest {
  id: string;
  requester_id: string;
  requester: User;
  request_type: string;
  details: any;
  status: string;
  requested_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
  reviewer?: User;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

export default function UserManagement() {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [users, setUsers] = useState<User[]>([]);
  const [approvalRequests, setApprovalRequests] = useState<ApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Filters
  const [roleFilter, setRoleFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [hideNonStaff, setHideNonStaff] = useState(true);

  // Edit dialog
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Stats
  const [stats, setStats] = useState({
    totalUsers: 0,
    pendingApprovals: 0,
    verifiedUsers: 0,
    activeToday: 0,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('access_token');

      // Fetch users
      const usersResponse = await fetch('http://localhost:4000/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!usersResponse.ok) {
        throw new Error('Failed to fetch users');
      }

      const usersData = await usersResponse.json();
      setUsers(usersData.data || []);

      // Fetch approval requests
      const approvalsResponse = await fetch('http://localhost:4000/api/admin/approval-requests', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!approvalsResponse.ok) {
        throw new Error('Failed to fetch approval requests');
      }

      const approvalsData = await approvalsResponse.json();
      setApprovalRequests(approvalsData.data || []);

      // Calculate stats
      const today = new Date().toDateString();
      setStats({
        totalUsers: usersData.data?.length || 0,
        pendingApprovals: approvalsData.data?.filter((r: ApprovalRequest) => r.status === 'pending').length || 0,
        verifiedUsers: usersData.data?.filter((u: User) => u.email_verified).length || 0,
        activeToday: usersData.data?.filter((u: User) =>
          u.last_login && new Date(u.last_login).toDateString() === today
        ).length || 0,
      });

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setEditDialogOpen(true);
  };

  const handleSaveUser = async () => {
    if (!editingUser) return;

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`http://localhost:4000/api/admin/users/${editingUser.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          role: editingUser.role,
          staff_type: editingUser.staff_type,
          email_verified: editingUser.email_verified,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update user');
      }

      setSuccess('User updated successfully');
      setEditDialogOpen(false);
      fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user');
    }
  };

  const handleApprovalAction = async (requestId: string, action: 'approve' | 'reject') => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`http://localhost:4000/api/admin/approval-requests/${requestId}/${action}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to ${action} request`);
      }

      setSuccess(`Request ${action}d successfully`);
      fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to ${action} request`);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`http://localhost:4000/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete user');
      }

      setSuccess('User deleted successfully');
      fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete user');
    }
  };

  // Filter users based on search and role
  const filteredUsers = users.filter(user => {
    const matchesSearch = searchTerm === '' ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      `${user.first_name} ${user.last_name}`.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = roleFilter === 'all' || user.role === roleFilter;

    // Filter out non-staff users if hideNonStaff is true
    const isStaffUser = ['staff', 'lead', 'admin', 'developer', 'staff_admin', 'vendor_admin', 'entertainment_admin'].includes(user.role) ||
                        (user.staff_type && user.staff_type !== '');
    const matchesStaffFilter = !hideNonStaff || isStaffUser;

    return matchesSearch && matchesRole && matchesStaffFilter;
  });

  // Sort users: Joined date, then Staff Type, then Username
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    // First, sort by created_at (joined date) - newest first
    const dateCompare = new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    if (dateCompare !== 0) return dateCompare;

    // Then by staff type
    const staffTypeA = a.staff_type || '';
    const staffTypeB = b.staff_type || '';
    const staffTypeCompare = staffTypeA.localeCompare(staffTypeB);
    if (staffTypeCompare !== 0) return staffTypeCompare;

    // Finally by username
    const usernameA = a.username || '';
    const usernameB = b.username || '';
    return usernameA.localeCompare(usernameB);
  });

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'error';
      case 'developer': return 'secondary';
      case 'lead': return 'warning';
      case 'staff': return 'info';
      case 'visitor': return 'success';
      default: return 'default';
    }
  };

  const getStaffTypeColor = (staffType: string | undefined) => {
    if (!staffType) return 'default';
    switch (staffType) {
      case 'staff': return '#2196f3';
      case 'staff_so': return '#1976d2';
      case 'vendor': return '#4caf50';
      case 'vendor_so': return '#388e3c';
      case 'entertainer': return '#ff9800';
      case 'entertainer_so': return '#f57c00';
      default: return '#757575';
    }
  };

  const formatStaffType = (staffType: string | undefined) => {
    if (!staffType) return '';
    return staffType.replace('_so', ' S.O.').replace('_', ' ').split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getRequestTypeLabel = (type: string) => {
    switch (type) {
      case 'role_upgrade': return 'Role Upgrade';
      case 'crew_join': return 'Join Crew';
      case 'crew_create': return 'Create Crew';
      case 'booth_claim': return 'Claim Booth';
      default: return type;
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/admin')} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" component="h1">
          User Management
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" onClose={() => setSuccess(null)} sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                  <PersonIcon />
                </Avatar>
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Total Users
                  </Typography>
                  <Typography variant="h5">
                    {stats.totalUsers}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                  <GroupIcon />
                </Avatar>
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Pending Approvals
                  </Typography>
                  <Typography variant="h5">
                    {stats.pendingApprovals}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                  <VerifiedIcon />
                </Avatar>
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Verified Users
                  </Typography>
                  <Typography variant="h5">
                    {stats.verifiedUsers}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                  <SecurityIcon />
                </Avatar>
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Active Today
                  </Typography>
                  <Typography variant="h5">
                    {stats.activeToday}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper elevation={3}>
        <Tabs
          value={tabValue}
          onChange={(_, newValue) => setTabValue(newValue)}
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab label="All Users" />
          <Tab
            label={
              <Badge badgeContent={stats.pendingApprovals} color="warning">
                Approval Requests
              </Badge>
            }
          />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          {/* Filters */}
          <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center', flexWrap: 'wrap' }}>
            <TextField
              label="Search users"
              variant="outlined"
              size="small"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{ flexGrow: 1, minWidth: 200 }}
            />
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Role</InputLabel>
              <Select
                value={roleFilter}
                label="Role"
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <MenuItem value="all">All Roles</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="developer">Developer</MenuItem>
                <MenuItem value="lead">Lead</MenuItem>
                <MenuItem value="staff">Staff</MenuItem>
                <MenuItem value="visitor">Visitor</MenuItem>
                <MenuItem value="guest">Guest</MenuItem>
              </Select>
            </FormControl>
            <FormControlLabel
              control={
                <Switch
                  checked={hideNonStaff}
                  onChange={(e) => setHideNonStaff(e.target.checked)}
                />
              }
              label="Hide Non-Staff"
            />
            <Button
              variant="contained"
              color="primary"
              onClick={() => {
                // TODO: Implement create user dialog
                alert('Create User functionality coming soon');
              }}
            >
              Create New User
            </Button>
          </Box>

          {/* Users Table */}
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>User</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Staff Type</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Joined</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sortedUsers
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          <Avatar sx={{ width: 32, height: 32, mr: 1 }}>
                            {user.first_name?.[0] || user.username[0]}
                          </Avatar>
                          <Box>
                            <Typography variant="body2">
                              {user.display_name || `${user.first_name} ${user.last_name}` || user.username}
                            </Typography>
                            <Box display="flex" alignItems="center" gap={0.5}>
                              <Typography variant="caption" color="text.secondary">
                                @{user.username}
                              </Typography>
                            </Box>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Chip
                          label={user.role}
                          color={getRoleColor(user.role)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {user.staff_type && (
                          <Chip
                            label={formatStaffType(user.staff_type)}
                            size="small"
                            sx={{
                              backgroundColor: getStaffTypeColor(user.staff_type),
                              color: 'white',
                              fontWeight: 'bold'
                            }}
                          />
                        )}
                      </TableCell>
                      <TableCell>
                        <Box display="flex" gap={1}>
                          {user.email_verified && (
                            <Tooltip title="Email Verified">
                              <EmailIcon fontSize="small" color="success" />
                            </Tooltip>
                          )}
                          {user.phone && (
                            <Tooltip title="Phone Number on File">
                              <PhoneIcon fontSize="small" color="info" />
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        {new Date(user.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => handleEditUser(user)}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteUser(user.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={sortedUsers.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
          />
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          {/* Approval Requests */}
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Requester</TableCell>
                  <TableCell>Request Type</TableCell>
                  <TableCell>Details</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Requested</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {approvalRequests
                  .filter(req => req.status === 'pending')
                  .map((request) => (
                    <TableRow key={request.id}>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          <Avatar sx={{ width: 32, height: 32, mr: 1 }}>
                            {request.requester?.first_name?.[0] || request.requester?.username[0]}
                          </Avatar>
                          <Box>
                            <Typography variant="body2">
                              {request.requester?.display_name || request.requester?.username}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {request.requester?.email}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getRequestTypeLabel(request.request_type)}
                          size="small"
                          color="info"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {JSON.stringify(request.details)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={request.status}
                          size="small"
                          color={request.status === 'pending' ? 'warning' : 'default'}
                        />
                      </TableCell>
                      <TableCell>
                        {new Date(request.requested_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          color="success"
                          onClick={() => handleApprovalAction(request.id, 'approve')}
                        >
                          <CheckIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleApprovalAction(request.id, 'reject')}
                        >
                          <CloseIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                {approvalRequests.filter(req => req.status === 'pending').length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <Typography color="text.secondary">
                        No pending approval requests
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
      </Paper>

      {/* Edit User Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit User</DialogTitle>
        <DialogContent>
          {editingUser && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
              <TextField
                label="Username"
                value={editingUser.username}
                disabled
                fullWidth
              />
              <TextField
                label="Email"
                value={editingUser.email}
                disabled
                fullWidth
              />
              <FormControl fullWidth>
                <InputLabel>Role</InputLabel>
                <Select
                  value={editingUser.role}
                  label="Role"
                  onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                >
                  <MenuItem value="guest">Guest</MenuItem>
                  <MenuItem value="visitor">Visitor</MenuItem>
                  <MenuItem value="staff">Staff</MenuItem>
                  <MenuItem value="lead">Lead</MenuItem>
                  <MenuItem value="admin">Admin</MenuItem>
                  <MenuItem value="developer">Developer</MenuItem>
                </Select>
              </FormControl>
              {(editingUser.role === 'staff' || editingUser.role === 'lead') && (
                <FormControl fullWidth>
                  <InputLabel>Staff Type</InputLabel>
                  <Select
                    value={editingUser.staff_type || ''}
                    label="Staff Type"
                    onChange={(e) => setEditingUser({ ...editingUser, staff_type: e.target.value })}
                  >
                    <MenuItem value="">None</MenuItem>
                    <MenuItem value="staff">Staff</MenuItem>
                    <MenuItem value="staff_so">Staff S.O.</MenuItem>
                    <MenuItem value="vendor">Vendor</MenuItem>
                    <MenuItem value="vendor_so">Vendor S.O.</MenuItem>
                    <MenuItem value="entertainer">Entertainer</MenuItem>
                    <MenuItem value="entertainer_so">Entertainer S.O.</MenuItem>
                  </Select>
                </FormControl>
              )}
              <FormControl fullWidth>
                <InputLabel>Email Verified</InputLabel>
                <Select
                  value={editingUser.email_verified ? 'true' : 'false'}
                  label="Email Verified"
                  onChange={(e) => setEditingUser({ ...editingUser, email_verified: e.target.value === 'true' })}
                >
                  <MenuItem value="true">Yes</MenuItem>
                  <MenuItem value="false">No</MenuItem>
                </Select>
              </FormControl>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveUser} variant="contained" color="primary">
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}