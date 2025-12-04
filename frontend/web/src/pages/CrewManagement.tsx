import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Paper,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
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
  Alert,
  Avatar,
  Grid,
  Card,
  CardContent,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  FormControlLabel,
  Checkbox,
  CircularProgress,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  PersonAdd as PersonAddIcon,
  Settings as SettingsIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  AdminPanelSettings as AdminIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

interface CrewMember {
  id: string;
  user_id: string;
  crew_id: string;
  role: string;
  status: string;
  joined_at: string;
  can_edit_crew: boolean;
  can_manage_members: boolean;
  can_send_announcements: boolean;
  email: string;
  first_name: string;
  last_name: string;
  display_name: string;
  avatar_url?: string;
  user_role: string;
  staff_type?: string;
}

interface CrewApplication {
  id: string;
  crew_id: string;
  user_id: string;
  message?: string;
  answers?: any;
  status: string;
  created_at: string;
  email: string;
  first_name: string;
  last_name: string;
  display_name: string;
  avatar_url?: string;
}

interface Crew {
  id: string;
  name: string;
  code?: string;
  description?: string;
  category?: string;
  email?: string;
  phone?: string;
  website?: string;
  lead_id?: string;
  max_members: number;
  member_count: number;
  is_active: boolean;
  is_recruiting: boolean;
  visibility: string;
  requires_approval: boolean;
  meeting_info?: any;
  requirements?: any;
  benefits?: any;
}

const CrewManagement: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [crew, setCrew] = useState<Crew | null>(null);
  const [members, setMembers] = useState<CrewMember[]>([]);
  const [applications, setApplications] = useState<CrewApplication[]>([]);
  const [activeTab, setActiveTab] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [editMemberDialog, setEditMemberDialog] = useState(false);
  const [selectedMember, setSelectedMember] = useState<CrewMember | null>(null);
  const [memberUpdates, setMemberUpdates] = useState({
    role: '',
    can_edit_crew: false,
    can_manage_members: false,
    can_send_announcements: false,
  });
  const [reviewDialog, setReviewDialog] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<CrewApplication | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchCrewData();
    }
  }, [id]);

  const fetchCrewData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      // Fetch crew details
      const crewRes = await fetch(`/api/crews/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (!crewRes.ok) throw new Error('Failed to fetch crew');
      const crewData = await crewRes.json();
      setCrew(crewData.data);

      // Fetch members and applications
      const membersRes = await fetch(`/api/crews/${id}/members?includeApplications=true`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (!membersRes.ok) throw new Error('Failed to fetch members');
      const membersData = await membersRes.json();

      if (membersData.data.members) {
        setMembers(membersData.data.members);
        setApplications(membersData.data.applications || []);
      } else {
        setMembers(membersData.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load crew data');
    } finally {
      setLoading(false);
    }
  };

  const handleEditMember = (member: CrewMember) => {
    setSelectedMember(member);
    setMemberUpdates({
      role: member.role,
      can_edit_crew: member.can_edit_crew,
      can_manage_members: member.can_manage_members,
      can_send_announcements: member.can_send_announcements,
    });
    setEditMemberDialog(true);
  };

  const handleUpdateMember = async () => {
    if (!selectedMember || !id) return;

    try {
      setActionLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/crews/${id}/members/${selectedMember.user_id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(memberUpdates),
      });

      if (!response.ok) throw new Error('Failed to update member');

      alert('Member updated successfully!');
      setEditMemberDialog(false);
      fetchCrewData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update member');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!confirm('Are you sure you want to remove this member?')) return;

    try {
      setActionLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/crews/${id}/members/${memberId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to remove member');

      alert('Member removed successfully!');
      fetchCrewData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to remove member');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReviewApplication = async (action: 'approve' | 'reject') => {
    if (!selectedApplication) return;

    try {
      setActionLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/crews/applications/${selectedApplication.id}/review`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ action, notes: reviewNotes }),
      });

      if (!response.ok) throw new Error(`Failed to ${action} application`);

      alert(`Application ${action}d successfully!`);
      setReviewDialog(false);
      setReviewNotes('');
      fetchCrewData();
    } catch (err) {
      alert(err instanceof Error ? err.message : `Failed to ${action} application`);
    } finally {
      setActionLoading(false);
    }
  };

  const getUserBadge = (member: CrewMember) => {
    const badges = [];
    if (member.role === 'lead') badges.push({ label: 'Lead', color: 'primary' as const });
    if (member.user_role === 'admin') badges.push({ label: 'Admin', color: 'error' as const });
    if (member.user_role === 'developer') badges.push({ label: 'Dev', color: 'warning' as const });
    if (member.staff_type) badges.push({ label: member.staff_type.replace('_', ' ').toUpperCase(), color: 'info' as const });
    return badges;
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error || !crew) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">{error || 'Crew not found'}</Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/crews')} sx={{ mt: 2 }}>
          Back to Crews
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/crews')} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" component="h1" sx={{ flexGrow: 1 }}>
          Manage {crew.name}
        </Typography>
        <Button
          variant="outlined"
          startIcon={<EditIcon />}
          onClick={() => navigate(`/crews/${id}/edit`)}
        >
          Edit Crew
        </Button>
      </Box>

      {/* Crew Info Card */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Typography variant="h6" gutterBottom>Crew Information</Typography>
              <Typography variant="body2" paragraph>{crew.description}</Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Chip label={`${crew.member_count}/${crew.max_members} Members`} />
                {crew.category && <Chip label={crew.category} variant="outlined" />}
                {crew.is_recruiting && <Chip label="Recruiting" color="success" />}
                {crew.requires_approval && <Chip label="Approval Required" variant="outlined" />}
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" gutterBottom>Contact</Typography>
              {crew.email && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <EmailIcon fontSize="small" />
                  <Typography variant="body2">{crew.email}</Typography>
                </Box>
              )}
              {crew.phone && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <PhoneIcon fontSize="small" />
                  <Typography variant="body2">{crew.phone}</Typography>
                </Box>
              )}
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={activeTab} onChange={(_, newValue) => setActiveTab(newValue)}>
          <Tab label={`Members (${members.length})`} />
          <Tab label={`Applications (${applications.length})`} />
          <Tab label="Settings" />
        </Tabs>
      </Paper>

      {/* Members Tab */}
      {activeTab === 0 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Member</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Joined</TableCell>
                <TableCell>Permissions</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {members.map((member) => (
                <TableRow key={member.user_id}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar src={member.avatar_url}>
                        {member.display_name?.[0] || member.first_name?.[0]}
                      </Avatar>
                      <Box>
                        <Typography variant="body2">
                          {member.display_name || `${member.first_name} ${member.last_name}`}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {member.email}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                      {getUserBadge(member).map((badge, i) => (
                        <Chip key={i} label={badge.label} size="small" color={badge.color} />
                      ))}
                    </Box>
                  </TableCell>
                  <TableCell>{new Date(member.joined_at).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                      {member.can_edit_crew && <Chip label="Can Edit" size="small" variant="outlined" />}
                      {member.can_manage_members && <Chip label="Can Manage" size="small" variant="outlined" />}
                      {member.can_send_announcements && <Chip label="Can Announce" size="small" variant="outlined" />}
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => handleEditMember(member)}
                      disabled={member.user_id === user?.id}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleRemoveMember(member.user_id)}
                      disabled={member.user_id === user?.id}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Applications Tab */}
      {activeTab === 1 && (
        <Box>
          {applications.length === 0 ? (
            <Paper sx={{ p: 3, textAlign: 'center' }}>
              <Typography color="text.secondary">No pending applications</Typography>
            </Paper>
          ) : (
            <List>
              {applications.map((application) => (
                <Paper key={application.id} sx={{ mb: 2 }}>
                  <ListItem>
                    <ListItemAvatar>
                      <Avatar src={application.avatar_url}>
                        {application.display_name?.[0] || application.first_name?.[0]}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={application.display_name || `${application.first_name} ${application.last_name}`}
                      secondary={
                        <>
                          <Typography component="span" variant="body2">
                            {application.email}
                          </Typography>
                          {application.message && (
                            <>
                              <br />
                              <Typography component="span" variant="body2" color="text.secondary">
                                {application.message}
                              </Typography>
                            </>
                          )}
                          <br />
                          <Typography component="span" variant="caption" color="text.secondary">
                            Applied: {new Date(application.created_at).toLocaleDateString()}
                          </Typography>
                        </>
                      }
                    />
                    <ListItemSecondaryAction>
                      <IconButton
                        color="success"
                        onClick={() => {
                          setSelectedApplication(application);
                          setReviewDialog(true);
                        }}
                      >
                        <CheckIcon />
                      </IconButton>
                      <IconButton
                        color="error"
                        onClick={() => {
                          setSelectedApplication(application);
                          handleReviewApplication('reject');
                        }}
                      >
                        <CloseIcon />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                </Paper>
              ))}
            </List>
          )}
        </Box>
      )}

      {/* Settings Tab */}
      {activeTab === 2 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>Crew Settings</Typography>
          <Alert severity="info">
            To edit crew settings, use the "Edit Crew" button at the top of this page.
          </Alert>
        </Paper>
      )}

      {/* Edit Member Dialog */}
      <Dialog open={editMemberDialog} onClose={() => setEditMemberDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Edit Member: {selectedMember?.display_name || `${selectedMember?.first_name} ${selectedMember?.last_name}`}
        </DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2, mb: 2 }}>
            <InputLabel>Role</InputLabel>
            <Select
              value={memberUpdates.role}
              label="Role"
              onChange={(e) => setMemberUpdates({ ...memberUpdates, role: e.target.value })}
            >
              <MenuItem value="member">Member</MenuItem>
              <MenuItem value="lead">Lead</MenuItem>
              <MenuItem value="co-lead">Co-Lead</MenuItem>
            </Select>
          </FormControl>

          <Typography variant="subtitle2" gutterBottom>Permissions</Typography>
          <FormControlLabel
            control={
              <Checkbox
                checked={memberUpdates.can_edit_crew}
                onChange={(e) => setMemberUpdates({ ...memberUpdates, can_edit_crew: e.target.checked })}
              />
            }
            label="Can edit crew details"
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={memberUpdates.can_manage_members}
                onChange={(e) => setMemberUpdates({ ...memberUpdates, can_manage_members: e.target.checked })}
              />
            }
            label="Can manage members"
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={memberUpdates.can_send_announcements}
                onChange={(e) => setMemberUpdates({ ...memberUpdates, can_send_announcements: e.target.checked })}
              />
            }
            label="Can send announcements"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditMemberDialog(false)}>Cancel</Button>
          <Button onClick={handleUpdateMember} variant="contained" disabled={actionLoading}>
            Update
          </Button>
        </DialogActions>
      </Dialog>

      {/* Review Application Dialog */}
      <Dialog open={reviewDialog} onClose={() => setReviewDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Review Application</DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2">Applicant</Typography>
            <Typography>
              {selectedApplication?.display_name || `${selectedApplication?.first_name} ${selectedApplication?.last_name}`}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {selectedApplication?.email}
            </Typography>
          </Box>

          {selectedApplication?.message && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2">Message</Typography>
              <Typography variant="body2">{selectedApplication.message}</Typography>
            </Box>
          )}

          <TextField
            fullWidth
            multiline
            rows={3}
            label="Review Notes (optional)"
            value={reviewNotes}
            onChange={(e) => setReviewNotes(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewDialog(false)}>Cancel</Button>
          <Button
            onClick={() => handleReviewApplication('reject')}
            color="error"
            disabled={actionLoading}
          >
            Reject
          </Button>
          <Button
            onClick={() => handleReviewApplication('approve')}
            variant="contained"
            color="success"
            disabled={actionLoading}
          >
            Approve
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default CrewManagement;