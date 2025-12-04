import React, { useState, useEffect, useMemo } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  TextField,
  InputAdornment,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Alert,
  Skeleton,
  Fab,
  Switch,
  FormControlLabel,
  Avatar,
  AvatarGroup,
  Tooltip,
  Divider,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  People as PeopleIcon,
  Info as InfoIcon,
  Edit as EditIcon,
  Settings as SettingsIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Link as LinkIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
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
  logo_url?: string;
  banner_url?: string;
  created_at: string;
  updated_at: string;
  team_id?: string;
  team_name?: string;
  team_code?: string;
  team_category?: string;
  team_type?: string;
}

interface UserCrew extends Crew {
  role: string;
  joined_at: string;
  can_edit_crew: boolean;
  can_manage_members: boolean;
  can_send_announcements: boolean;
}

const Crews: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [crews, setCrews] = useState<Crew[]>([]);
  const [userCrews, setUserCrews] = useState<UserCrew[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [teamFilter, setTeamFilter] = useState('all');
  const [teamCategories, setTeamCategories] = useState<string[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [groupByTeam, setGroupByTeam] = useState(true);
  const [recruitingOnly, setRecruitingOnly] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [joinDialogOpen, setJoinDialogOpen] = useState(false);
  const [selectedCrew, setSelectedCrew] = useState<Crew | null>(null);
  const [joinMessage, setJoinMessage] = useState('');
  const [joinLoading, setJoinLoading] = useState(false);

  useEffect(() => {
    fetchCrews();
    fetchTeamCategories();
    fetchTeams();
    if (user) {
      fetchUserCrews();
    }
  }, [user]);

  const fetchCrews = async () => {
    try {
      setLoading(true);
      console.log('Fetching crews from:', 'http://localhost:4000/api/crews');
      const response = await fetch('http://localhost:4000/api/crews');
      console.log('Response status:', response.status);
      if (!response.ok) throw new Error('Failed to fetch crews');
      const data = await response.json();
      console.log('Crews data received:', data);
      setCrews(data.data || []);
    } catch (err) {
      console.error('Error fetching crews:', err);
      setError(err instanceof Error ? err.message : 'Failed to load crews');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserCrews = async () => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      if (!token) {
        // User not logged in, skip fetching user crews
        return;
      }
      const response = await fetch('http://localhost:4000/api/crews/user/my-crews', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        if (response.status === 401) {
          // Token might be expired, clear it
          localStorage.removeItem('token');
          localStorage.removeItem('access_token');
          return;
        }
        throw new Error('Failed to fetch user crews');
      }
      const data = await response.json();
      setUserCrews(data.data);
    } catch (err) {
      console.error('Failed to fetch user crews:', err);
    }
  };

  const fetchTeamCategories = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/teams/categories/list');
      if (response.ok) {
        const data = await response.json();
        setTeamCategories(data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch team categories:', err);
    }
  };

  const fetchTeams = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/teams?isActive=true');
      if (response.ok) {
        const data = await response.json();
        setTeams(data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch teams:', err);
    }
  };

  const handleJoinCrew = async () => {
    if (!selectedCrew || !user) return;

    try {
      setJoinLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:4000/api/crews/${selectedCrew.id}/apply`, {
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
        fetchUserCrews();
      } else {
        alert('Your application has been submitted for review!');
      }

      setJoinDialogOpen(false);
      setJoinMessage('');
      setSelectedCrew(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to join crew');
    } finally {
      setJoinLoading(false);
    }
  };

  const isUserInCrew = (crewId: string) => {
    return userCrews.some(uc => uc.id === crewId);
  };

  const getUserRoleInCrew = (crewId: string) => {
    const userCrew = userCrews.find(uc => uc.id === crewId);
    return userCrew?.role;
  };

  const canEditCrew = (crewId: string) => {
    const userCrew = userCrews.find(uc => uc.id === crewId);
    return userCrew?.can_edit_crew || userCrew?.role === 'lead' ||
           ['admin', 'developer'].includes(user?.role || '');
  };

  const filteredCrews = crews.filter(crew => {
    const matchesSearch = crew.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         crew.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || crew.team_category === categoryFilter;
    const matchesTeam = teamFilter === 'all' || crew.team_id === teamFilter;
    const matchesRecruiting = !recruitingOnly || crew.is_recruiting;
    return matchesSearch && matchesCategory && matchesTeam && matchesRecruiting;
  });

  // Group crews by team
  const groupedCrews = useMemo(() => {
    if (!groupByTeam) {
      return { 'All Crews': filteredCrews };
    }

    const grouped = filteredCrews.reduce((acc, crew) => {
      const teamName = crew.team_name || 'Unassigned';
      if (!acc[teamName]) {
        acc[teamName] = [];
      }
      acc[teamName].push(crew);
      return acc;
    }, {} as Record<string, typeof filteredCrews>);

    // Sort teams alphabetically
    return Object.keys(grouped)
      .sort()
      .reduce((acc, key) => {
        acc[key] = grouped[key];
        return acc;
      }, {} as Record<string, typeof filteredCrews>);
  }, [filteredCrews, groupByTeam]);

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1">
          Crews
        </Typography>
        {user && ['lead', 'admin', 'developer'].includes(user.role) && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/crews/new')}
          >
            Create Crew
          </Button>
        )}
      </Box>

      {/* Filters */}
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              placeholder="Search crews..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>Team</InputLabel>
              <Select
                value={teamFilter}
                label="Team"
                onChange={(e) => setTeamFilter(e.target.value)}
              >
                <MenuItem value="all">All Teams</MenuItem>
                {teams.map(team => (
                  <MenuItem key={team.id} value={team.id}>
                    {team.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>Team Category</InputLabel>
              <Select
                value={categoryFilter}
                label="Team Category"
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <MenuItem value="all">All Categories</MenuItem>
                {teamCategories.map(cat => (
                  <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControlLabel
              control={
                <Switch
                  checked={recruitingOnly}
                  onChange={(e) => setRecruitingOnly(e.target.checked)}
                />
              }
              label="Recruiting Only"
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControlLabel
              control={
                <Switch
                  checked={groupByTeam}
                  onChange={(e) => setGroupByTeam(e.target.checked)}
                />
              }
              label="Group by Team"
            />
          </Grid>
        </Grid>
      </Box>

      {/* User's Crews */}
      {user && userCrews.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            My Crews
          </Typography>
          <Grid container spacing={2}>
            {userCrews.map(crew => (
              <Grid item xs={12} md={6} lg={4} key={crew.id}>
                <Card
                  sx={{
                    height: '100%',
                    border: '2px solid',
                    borderColor: 'primary.main',
                    position: 'relative'
                  }}
                >
                  {crew.role === 'lead' && (
                    <Chip
                      label="LEAD"
                      color="primary"
                      size="small"
                      sx={{ position: 'absolute', top: 8, right: 8 }}
                    />
                  )}
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {crew.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {crew.description || 'No description available'}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                      <Chip
                        icon={<PeopleIcon />}
                        label={`${crew.member_count}/${crew.max_members}`}
                        size="small"
                      />
                      {crew.category && (
                        <Chip label={crew.category} size="small" variant="outlined" />
                      )}
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                      Joined: {new Date(crew.joined_at).toLocaleDateString()}
                    </Typography>
                  </CardContent>
                  <CardActions>
                    <Button
                      size="small"
                      onClick={() => navigate(`/crews/${crew.id}`)}
                    >
                      View
                    </Button>
                    {canEditCrew(crew.id) && (
                      <Button
                        size="small"
                        startIcon={<SettingsIcon />}
                        onClick={() => navigate(`/crews/${crew.id}/manage`)}
                      >
                        Manage
                      </Button>
                    )}
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* All Crews */}
      {loading ? (
        <Grid container spacing={2}>
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Grid item xs={12} md={6} lg={4} key={i}>
              <Skeleton variant="rectangular" height={200} />
            </Grid>
          ))}
        </Grid>
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : (
        <Box>
          {Object.entries(groupedCrews).map(([teamName, teamCrews]) => (
            <Box key={teamName} sx={{ mb: 4 }}>
              {groupByTeam && teamName !== 'All Crews' && (
                <Typography variant="h5" sx={{ mb: 2, borderBottom: 2, borderColor: 'divider', pb: 1 }}>
                  {teamName} ({teamCrews.length} crew{teamCrews.length !== 1 ? 's' : ''})
                </Typography>
              )}
              <Grid container spacing={2}>
                {teamCrews.map(crew => {
                  const isInCrew = isUserInCrew(crew.id);
                  const userRole = getUserRoleInCrew(crew.id);

                  return (
                    <Grid item xs={12} md={6} lg={4} key={crew.id}>
                      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                        {crew.banner_url && (
                          <Box
                            sx={{
                              height: 100,
                              backgroundImage: `url(${crew.banner_url})`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                            }}
                          />
                        )}
                        <CardContent sx={{ flexGrow: 1 }}>
                          {/* Team Badge */}
                          {crew.team_name && (
                            <Box sx={{ mb: 1 }}>
                              <Chip
                                label={`${crew.team_name}${crew.team_category ? ` - ${crew.team_category}` : ''}`}
                                color="secondary"
                                size="small"
                                variant="outlined"
                              />
                            </Box>
                          )}

                          <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                            {crew.logo_url && (
                              <Avatar
                                src={crew.logo_url}
                                sx={{ width: 56, height: 56, mr: 2 }}
                              />
                            )}
                            <Box sx={{ flexGrow: 1 }}>
                              <Typography variant="h6" gutterBottom>
                                {crew.name}
                                {crew.code && (
                                  <Typography component="span" variant="caption" sx={{ ml: 1 }}>
                                    ({crew.code})
                                  </Typography>
                                )}
                              </Typography>
                              {isInCrew && (
                                <Chip
                                  label={userRole}
                                  color="primary"
                                  size="small"
                                  sx={{ mb: 1 }}
                                />
                              )}
                            </Box>
                          </Box>

                          <Typography variant="body2" color="text.secondary" paragraph>
                            {crew.description || 'No description available'}
                          </Typography>

                          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                            <Chip
                              icon={<PeopleIcon />}
                              label={`${crew.member_count || 0}/${crew.max_members || 50}`}
                              size="small"
                            />
                            {/* Always show Approval Required */}
                            <Chip label="Approval Required" color="warning" size="small" />
                            {crew.is_recruiting && (
                              <Chip label="Recruiting" color="success" size="small" />
                            )}
                    </Box>

                    {/* Contact info */}
                    <Box sx={{ mt: 'auto' }}>
                      {crew.email && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <EmailIcon fontSize="small" color="action" />
                          <Typography variant="caption" color="text.secondary">
                            {crew.email}
                          </Typography>
                        </Box>
                      )}
                      {crew.phone && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <PhoneIcon fontSize="small" color="action" />
                          <Typography variant="caption" color="text.secondary">
                            {crew.phone}
                          </Typography>
                        </Box>
                      )}
                      {crew.website && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <LinkIcon fontSize="small" color="action" />
                          <Typography variant="caption" color="text.secondary">
                            {crew.website}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </CardContent>

                  <CardActions>
                    <Button
                      size="small"
                      onClick={() => navigate(`/crews/${crew.id}`)}
                    >
                      View Details
                    </Button>
                    {user && !isInCrew && crew.is_recruiting && (
                      <Button
                        size="small"
                        color="primary"
                        onClick={() => {
                          setSelectedCrew(crew);
                          setJoinDialogOpen(true);
                        }}
                      >
                        Join
                      </Button>
                    )}
                    {canEditCrew(crew.id) && (
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/crews/${crew.id}/edit`)}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    )}
                  </CardActions>
                </Card>
              </Grid>
                    );
                  })}
                </Grid>
              </Box>
            ))}
          </Box>
        )}

      {/* Join Crew Dialog */}
      <Dialog
        open={joinDialogOpen}
        onClose={() => setJoinDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Join {selectedCrew?.name}
        </DialogTitle>
        <DialogContent>
          {selectedCrew?.requires_approval ? (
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
            {selectedCrew?.requires_approval ? 'Submit Application' : 'Join Crew'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Crews;