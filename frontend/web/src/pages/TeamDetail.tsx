import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Button,
  Chip,
  Alert,
  Skeleton,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  People as PeopleIcon,
  Groups as GroupsIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Business as BusinessIcon,
  TheaterComedy as EntertainmentIcon,
  Store as VendorIcon,
  PersonAdd as PersonAddIcon,
  Check as CheckIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import teamService from '../services/team.service';
import { Team, TeamMember, TeamApplication } from '../types/team.types';
import { useAuth } from '../contexts/AuthContext';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`team-tabpanel-${index}`}
      aria-labelledby={`team-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

const TeamDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [team, setTeam] = useState<Team | null>(null);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [applications, setApplications] = useState<TeamApplication[]>([]);
  const [crews, setCrews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const [applicationDialogOpen, setApplicationDialogOpen] = useState(false);
  const [applicationMessage, setApplicationMessage] = useState('');
  const [submittingApplication, setSubmittingApplication] = useState(false);

  const isTeamAdmin = user && team && (
    user.role === 'admin' ||
    user.role === 'developer' ||
    (team.type === 'staff' && user.role === 'staff_admin') ||
    (team.type === 'vendor' && user.role === 'vendor_admin') ||
    (team.type === 'entertainment' && user.role === 'entertainment_admin')
  );

  const isTeamLead = members.some(m => m.user_id === user?.id && m.is_lead);
  const canManageTeam = isTeamAdmin || isTeamLead;
  const isMember = members.some(m => m.user_id === user?.id);
  const hasApplied = applications.some(a => a.user_id === user?.id && a.status === 'pending');

  useEffect(() => {
    if (id) {
      loadTeamData();
    }
  }, [id]);

  const loadTeamData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [teamData, membersData, crewsData] = await Promise.all([
        teamService.getTeam(id!),
        teamService.getTeamMembers(id!),
        teamService.getTeamCrews(id!)
      ]);

      setTeam(teamData);
      setMembers(membersData);
      setCrews(crewsData || []);

      // Load applications if user can manage team
      if (user) {
        try {
          const appsData = await teamService.getTeamApplications(id!);
          setApplications(appsData);
        } catch (err) {
          // User might not have permission to view applications
          console.debug('Could not load applications:', err);
        }
      }
    } catch (err: any) {
      console.error('Error loading team:', err);
      setError(err.response?.data?.error?.message || 'Failed to load team details');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyToTeam = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      setSubmittingApplication(true);
      await teamService.applyToTeam(id!, { message: applicationMessage });
      setApplicationDialogOpen(false);
      setApplicationMessage('');
      // Reload to update application status
      await loadTeamData();
    } catch (err: any) {
      console.error('Error applying to team:', err);
      setError(err.response?.data?.error?.message || 'Failed to submit application');
    } finally {
      setSubmittingApplication(false);
    }
  };

  const handleApplicationAction = async (applicationId: string, action: 'approve' | 'reject') => {
    try {
      if (action === 'approve') {
        await teamService.approveApplication(id!, applicationId);
      } else {
        await teamService.rejectApplication(id!, applicationId);
      }
      await loadTeamData();
    } catch (err: any) {
      console.error(`Error ${action}ing application:`, err);
      setError(err.response?.data?.error?.message || `Failed to ${action} application`);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (window.confirm('Are you sure you want to remove this member from the team?')) {
      try {
        await teamService.removeTeamMember(id!, memberId);
        await loadTeamData();
      } catch (err: any) {
        console.error('Error removing member:', err);
        setError(err.response?.data?.error?.message || 'Failed to remove member');
      }
    }
  };

  const handleToggleLead = async (memberId: string, currentIsLead: boolean) => {
    try {
      await teamService.updateTeamMember(id!, memberId, { is_lead: !currentIsLead });
      await loadTeamData();
    } catch (err: any) {
      console.error('Error updating member:', err);
      setError(err.response?.data?.error?.message || 'Failed to update member');
    }
  };

  const getTeamIcon = (type: string) => {
    switch (type) {
      case 'staff':
        return <BusinessIcon />;
      case 'vendor':
        return <VendorIcon />;
      case 'entertainment':
        return <EntertainmentIcon />;
      default:
        return <GroupsIcon />;
    }
  };

  const getTeamColor = (type: string): "primary" | "success" | "secondary" | "default" => {
    switch (type) {
      case 'staff':
        return 'primary';
      case 'vendor':
        return 'success';
      case 'entertainment':
        return 'secondary';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Skeleton variant="text" width="200px" height={40} />
        <Skeleton variant="text" width="100%" height={200} />
        <Skeleton variant="text" width="100%" height={400} />
      </Container>
    );
  }

  if (error && !team) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Alert severity="error">{error}</Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/teams')} sx={{ mt: 2 }}>
          Back to Teams
        </Button>
      </Container>
    );
  }

  if (!team) {
    return null;
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/teams')} sx={{ mb: 2 }}>
        Back to Teams
      </Button>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {getTeamIcon(team.type)}
            <Typography variant="h4" component="h1" sx={{ ml: 2, fontWeight: 600 }}>
              {team.name}
            </Typography>
          </Box>
          {canManageTeam && (
            <Box>
              <IconButton onClick={() => navigate(`/teams/${id}/edit`)}>
                <EditIcon />
              </IconButton>
              <IconButton color="error">
                <DeleteIcon />
              </IconButton>
            </Box>
          )}
        </Box>

        {team.code && (
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Code: {team.code}
          </Typography>
        )}

        <Box sx={{ mb: 2 }}>
          <Chip
            label={team.type.toUpperCase()}
            color={getTeamColor(team.type)}
            sx={{ mr: 1 }}
          />
          {team.is_active && (
            <Chip label="Active" color="success" sx={{ mr: 1 }} />
          )}
          {team.is_recruiting && (
            <Chip label="Recruiting" color="info" variant="outlined" sx={{ mr: 1 }} />
          )}
          {isMember && (
            <Chip label="Member" color="primary" variant="outlined" sx={{ mr: 1 }} />
          )}
          {isTeamLead && (
            <Chip label="Team Lead" color="warning" sx={{ mr: 1 }} />
          )}
        </Box>

        <Typography variant="body1" paragraph>
          {team.description || 'No description available'}
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <GroupsIcon sx={{ mr: 1, color: 'text.secondary' }} />
              <Box>
                <Typography variant="body2" color="text.secondary">Crews</Typography>
                <Typography variant="h6">{team.crew_count}</Typography>
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <PeopleIcon sx={{ mr: 1, color: 'text.secondary' }} />
              <Box>
                <Typography variant="body2" color="text.secondary">Total Members</Typography>
                <Typography variant="h6">{team.total_member_count}</Typography>
              </Box>
            </Box>
          </Grid>
          {team.email && (
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <EmailIcon sx={{ mr: 1, color: 'text.secondary' }} />
                <Box>
                  <Typography variant="body2" color="text.secondary">Email</Typography>
                  <Typography variant="body1">{team.email}</Typography>
                </Box>
              </Box>
            </Grid>
          )}
          {team.phone && (
            <Grid item xs={12} sm={6} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <PhoneIcon sx={{ mr: 1, color: 'text.secondary' }} />
                <Box>
                  <Typography variant="body2" color="text.secondary">Phone</Typography>
                  <Typography variant="body1">{team.phone}</Typography>
                </Box>
              </Box>
            </Grid>
          )}
        </Grid>

        {!isMember && team.is_recruiting && !hasApplied && (
          <Box sx={{ mt: 3 }}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<PersonAddIcon />}
              onClick={() => setApplicationDialogOpen(true)}
            >
              Apply to Join Team
            </Button>
          </Box>
        )}

        {hasApplied && (
          <Alert severity="info" sx={{ mt: 2 }}>
            Your application is pending review
          </Alert>
        )}
      </Paper>

      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab label={`Members (${members.length })`} />
          {canManageTeam && <Tab label={`Applications (${applications.filter(a => a.status === 'pending').length})`} />}
          <Tab label="Crews" />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          <List>
            {members.length === 0 ? (
              <ListItem>
                <ListItemText primary="No members yet" />
              </ListItem>
            ) : (
              members.map((member) => (
                <ListItem
                  key={member.id}
                  secondaryAction={
                    canManageTeam && (
                      <Box>
                        {isTeamAdmin && (
                          <IconButton
                            onClick={() => handleToggleLead(member.id, member.is_lead || false)}
                            color={member.is_lead ? 'warning' : 'default'}
                          >
                            {member.is_lead ? '⭐' : '☆'}
                          </IconButton>
                        )}
                        {canManageTeam && member.user_id !== user?.id && (
                          <IconButton
                            edge="end"
                            onClick={() => handleRemoveMember(member.id)}
                            color="error"
                          >
                            <DeleteIcon />
                          </IconButton>
                        )}
                      </Box>
                    )
                  }
                >
                  <ListItemAvatar>
                    <Avatar>{member.user_name?.[0]?.toUpperCase()}</Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {member.user_name}
                        {member.is_lead && <Chip label="Lead" size="small" color="warning" />}
                      </Box>
                    }
                    secondary={`Joined ${new Date(member.joined_at).toLocaleDateString()}`}
                  />
                </ListItem>
              ))
            )}
          </List>
        </TabPanel>

        {canManageTeam && (
          <TabPanel value={tabValue} index={1}>
            <List>
              {applications.filter(a => a.status === 'pending').length === 0 ? (
                <ListItem>
                  <ListItemText primary="No pending applications" />
                </ListItem>
              ) : (
                applications
                  .filter(a => a.status === 'pending')
                  .map((application) => (
                    <ListItem
                      key={application.id}
                      secondaryAction={
                        <Box>
                          <IconButton
                            color="success"
                            onClick={() => handleApplicationAction(application.id, 'approve')}
                          >
                            <CheckIcon />
                          </IconButton>
                          <IconButton
                            color="error"
                            onClick={() => handleApplicationAction(application.id, 'reject')}
                          >
                            <CloseIcon />
                          </IconButton>
                        </Box>
                      }
                    >
                      <ListItemAvatar>
                        <Avatar>{application.user_name?.[0]?.toUpperCase()}</Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={application.user_name}
                        secondary={
                          <>
                            Applied {new Date(application.created_at).toLocaleDateString()}
                            {application.message && <><br />{application.message}</>}
                          </>
                        }
                      />
                    </ListItem>
                  ))
              )}
            </List>
          </TabPanel>
        )}

        <TabPanel value={tabValue} index={canManageTeam ? 2 : 1}>
          {canManageTeam && (
            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                onClick={() => navigate(`/crews/create?team=${id}`)}
              >
                Create New Crew
              </Button>
            </Box>
          )}

          {crews.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="text.secondary">
                No crews yet. {canManageTeam && 'Create the first crew to get started!'}
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={2}>
              {crews.map((crew) => (
                <Grid item xs={12} md={6} key={crew.id}>
                  <Paper sx={{ p: 2, '&:hover': { boxShadow: 3 }, cursor: 'pointer' }} onClick={() => navigate(`/crews/${crew.id}`)}>
                    <Typography variant="h6">{crew.name}</Typography>
                    {crew.code && (
                      <Typography variant="caption" color="text.secondary">
                        Code: {crew.code}
                      </Typography>
                    )}
                    <Typography variant="body2" sx={{ mt: 1, mb: 2 }}>
                      {crew.description || 'No description'}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      {crew.is_active && (
                        <Chip label="Active" size="small" color="success" />
                      )}
                      {crew.is_recruiting && (
                        <Chip label="Recruiting" size="small" color="info" />
                      )}
                      <Chip
                        label={`${crew.member_count || 0} members`}
                        size="small"
                        icon={<PeopleIcon />}
                      />
                      {crew.max_members && (
                        <Chip
                          label={`Max: ${crew.max_members}`}
                          size="small"
                          variant="outlined"
                        />
                      )}
                    </Box>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          )}
        </TabPanel>
      </Paper>

      <Dialog open={applicationDialogOpen} onClose={() => setApplicationDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Apply to Join {team.name}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Message (optional)"
            value={applicationMessage}
            onChange={(e) => setApplicationMessage(e.target.value)}
            placeholder="Tell us why you'd like to join this team..."
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setApplicationDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleApplyToTeam}
            disabled={submittingApplication}
          >
            Submit Application
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default TeamDetail;