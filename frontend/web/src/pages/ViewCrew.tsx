import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  Chip,
  Avatar,
  AvatarGroup,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Settings as SettingsIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Link as LinkIcon,
  LocationOn as LocationIcon,
  Schedule as ScheduleIcon,
  People as PeopleIcon,
  PersonAdd as PersonAddIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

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
  logo_url?: string;
  banner_url?: string;
  created_at: string;
  updated_at: string;
}

interface CrewMember {
  id: string;
  user_id: string;
  role: string;
  joined_at: string;
  email: string;
  first_name: string;
  last_name: string;
  display_name: string;
  avatar_url?: string;
}

const ViewCrew: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [crew, setCrew] = useState<Crew | null>(null);
  const [members, setMembers] = useState<CrewMember[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [joinDialogOpen, setJoinDialogOpen] = useState(false);
  const [joinMessage, setJoinMessage] = useState('');
  const [joinLoading, setJoinLoading] = useState(false);
  const [isMember, setIsMember] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchCrewData();
    }
  }, [id]);

  const fetchCrewData = async () => {
    try {
      setLoading(true);

      // Fetch crew details
      const crewResponse = await fetch(`/api/crews/${id}`);
      if (!crewResponse.ok) throw new Error('Failed to fetch crew');
      const crewData = await crewResponse.json();
      setCrew(crewData.data);

      // Fetch crew members
      const membersResponse = await fetch(`/api/crews/${id}/members`);
      if (!membersResponse.ok) throw new Error('Failed to fetch members');
      const membersData = await membersResponse.json();
      setMembers(membersData.data);

      // Check if current user is a member
      if (user) {
        const currentUserMember = membersData.data.find(
          (m: CrewMember) => m.user_id === user.id
        );
        if (currentUserMember) {
          setIsMember(true);
          setUserRole(currentUserMember.role);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load crew');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinCrew = async () => {
    if (!crew || !user) return;

    try {
      setJoinLoading(true);
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const response = await fetch(`/api/crews/${crew.id}/apply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ message: joinMessage }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to join crew');
      }

      const result = await response.json();

      if (result.data.type === 'direct_join') {
        alert('Successfully joined the crew!');
        fetchCrewData();
      } else {
        alert('Your application has been submitted for review!');
      }

      setJoinDialogOpen(false);
      setJoinMessage('');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to join crew');
    } finally {
      setJoinLoading(false);
    }
  };

  const canManageCrew = () => {
    if (!user) return false;
    if (['admin', 'developer'].includes(user.role)) return true;
    if (userRole === 'lead') return true;
    return false;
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
          {crew.name}
        </Typography>
        {canManageCrew() && (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/crews/${id}/edit`)}
            >
              Edit
            </Button>
            <Button
              variant="contained"
              startIcon={<SettingsIcon />}
              onClick={() => navigate(`/crews/${id}/manage`)}
            >
              Manage
            </Button>
          </Box>
        )}
      </Box>

      <Grid container spacing={3}>
        {/* Main Content */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>About</Typography>
            <Typography variant="body1" paragraph>
              {crew.description || 'No description available'}
            </Typography>

            {/* Chips for status */}
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 3 }}>
              {crew.category && (
                <Chip label={crew.category} color="primary" variant="outlined" />
              )}
              {crew.is_recruiting && (
                <Chip label="Recruiting" color="success" />
              )}
              {crew.requires_approval && (
                <Chip label="Approval Required" variant="outlined" />
              )}
              <Chip
                icon={<PeopleIcon />}
                label={`${crew.member_count}/${crew.max_members} Members`}
              />
            </Box>

            {/* Requirements and Benefits */}
            {crew.requirements && crew.requirements.length > 0 && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>Requirements</Typography>
                <List dense>
                  {crew.requirements.map((req: string, index: number) => (
                    <ListItem key={index}>
                      <Typography variant="body2">• {req}</Typography>
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}

            {crew.benefits && crew.benefits.length > 0 && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>Benefits</Typography>
                <List dense>
                  {crew.benefits.map((benefit: string, index: number) => (
                    <ListItem key={index}>
                      <Typography variant="body2">• {benefit}</Typography>
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}

            {/* Join Button */}
            {user && !isMember && crew.is_recruiting && (
              <Box sx={{ mt: 3 }}>
                <Button
                  variant="contained"
                  startIcon={<PersonAddIcon />}
                  onClick={() => setJoinDialogOpen(true)}
                  fullWidth
                >
                  Join This Crew
                </Button>
              </Box>
            )}

            {isMember && (
              <Alert severity="info" sx={{ mt: 3 }}>
                You are a {userRole} of this crew
              </Alert>
            )}
          </Paper>

          {/* Members Section */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Members ({members.length})
            </Typography>
            <List>
              {members.slice(0, 10).map((member) => (
                <React.Fragment key={member.id}>
                  <ListItem>
                    <ListItemAvatar>
                      <Avatar src={member.avatar_url}>
                        {member.display_name?.[0] || member.first_name?.[0]}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={member.display_name || `${member.first_name} ${member.last_name}`}
                      secondary={
                        <>
                          {member.role === 'lead' && (
                            <Chip label="Lead" size="small" color="primary" sx={{ mr: 1 }} />
                          )}
                          Joined {new Date(member.joined_at).toLocaleDateString()}
                        </>
                      }
                    />
                  </ListItem>
                  <Divider variant="inset" component="li" />
                </React.Fragment>
              ))}
            </List>
            {members.length > 10 && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
                And {members.length - 10} more members...
              </Typography>
            )}
          </Paper>
        </Grid>

        {/* Sidebar */}
        <Grid item xs={12} md={4}>
          {/* Contact Card */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Contact Information</Typography>

              {crew.email && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <EmailIcon color="action" />
                  <Typography variant="body2">{crew.email}</Typography>
                </Box>
              )}

              {crew.phone && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <PhoneIcon color="action" />
                  <Typography variant="body2">{crew.phone}</Typography>
                </Box>
              )}

              {crew.website && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <LinkIcon color="action" />
                  <Typography variant="body2">
                    <a href={crew.website} target="_blank" rel="noopener noreferrer">
                      {crew.website}
                    </a>
                  </Typography>
                </Box>
              )}

              {!crew.email && !crew.phone && !crew.website && (
                <Typography variant="body2" color="text.secondary">
                  No contact information available
                </Typography>
              )}
            </CardContent>
          </Card>

          {/* Meeting Info Card */}
          {crew.meeting_info && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Meetings</Typography>

                {crew.meeting_info.location && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <LocationIcon color="action" />
                    <Typography variant="body2">{crew.meeting_info.location}</Typography>
                  </Box>
                )}

                {crew.meeting_info.time && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <ScheduleIcon color="action" />
                    <Typography variant="body2">{crew.meeting_info.time}</Typography>
                  </Box>
                )}

                {crew.meeting_info.notes && (
                  <Typography variant="body2" color="text.secondary">
                    {crew.meeting_info.notes}
                  </Typography>
                )}
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      {/* Join Crew Dialog */}
      <Dialog
        open={joinDialogOpen}
        onClose={() => setJoinDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Join {crew.name}
        </DialogTitle>
        <DialogContent>
          {crew.requires_approval ? (
            <>
              <Alert severity="info" sx={{ mb: 2 }}>
                This crew requires approval. Your application will be reviewed by the crew lead.
              </Alert>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Message (optional)"
                placeholder="Tell us why you want to join this crew..."
                value={joinMessage}
                onChange={(e) => setJoinMessage(e.target.value)}
                sx={{ mt: 2 }}
              />
            </>
          ) : (
            <Typography>
              You will be added to this crew immediately.
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setJoinDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleJoinCrew}
            variant="contained"
            disabled={joinLoading}
          >
            {crew.requires_approval ? 'Submit Application' : 'Join Crew'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ViewCrew;