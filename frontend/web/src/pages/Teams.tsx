import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  TextField,
  MenuItem,
  IconButton,
  InputAdornment,
  Fab,
  Alert,
  Skeleton,
  Paper,
  Tabs,
  Tab
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  People as PeopleIcon,
  Groups as GroupsIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Business as BusinessIcon,
  TheaterComedy as EntertainmentIcon,
  Store as VendorIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import teamService from '../services/team.service';
import { Team, TeamType } from '../types/team.types';
import { useAuth } from '../contexts/AuthContext';

const Teams: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<TeamType | 'all'>('all');
  const [filterRecruiting, setFilterRecruiting] = useState<boolean | 'all'>('all');
  const [currentTab, setCurrentTab] = useState<'all' | 'my-teams'>('all');

  const canCreateTeam = user && ['admin', 'developer', 'staff_admin', 'vendor_admin', 'entertainment_admin'].includes(user.role);

  useEffect(() => {
    loadTeams();
  }, [filterType, filterRecruiting, currentTab]);

  const loadTeams = async () => {
    try {
      setLoading(true);
      setError(null);

      let data: Team[];
      if (currentTab === 'my-teams' && user) {
        data = await teamService.getUserTeams();
      } else {
        const filters: any = {
          isActive: true
        };
        if (filterType !== 'all') filters.type = filterType;
        if (filterRecruiting !== 'all') filters.isRecruiting = filterRecruiting;

        data = await teamService.getAllTeams(filters);
      }

      setTeams(data);
    } catch (err: any) {
      console.error('Error loading teams:', err);
      if (err.response?.status === 401 && currentTab === 'my-teams') {
        setError('Please log in to view your teams');
      } else {
        setError(err.response?.data?.error?.message || 'Failed to load teams');
      }
    } finally {
      setLoading(false);
    }
  };

  const filteredTeams = teams.filter(team =>
    team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    team.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    team.code?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTeamIcon = (type: TeamType) => {
    switch (type) {
      case TeamType.STAFF:
        return <BusinessIcon />;
      case TeamType.VENDOR:
        return <VendorIcon />;
      case TeamType.ENTERTAINMENT:
        return <EntertainmentIcon />;
      default:
        return <GroupsIcon />;
    }
  };

  const getTeamColor = (type: TeamType) => {
    switch (type) {
      case TeamType.STAFF:
        return 'primary';
      case TeamType.VENDOR:
        return 'success';
      case TeamType.ENTERTAINMENT:
        return 'secondary';
      default:
        return 'default';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
          Teams
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Explore and join teams coordinating different aspects of the fair
        </Typography>
      </Box>

      {user && (
        <Paper sx={{ mb: 3 }}>
          <Tabs
            value={currentTab}
            onChange={(e, value) => setCurrentTab(value)}
            indicatorColor="primary"
            textColor="primary"
          >
            <Tab label="All Teams" value="all" />
            <Tab label="My Teams" value="my-teams" />
          </Tabs>
        </Paper>
      )}

      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Search teams..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                )
              }}
            />
          </Grid>
          {currentTab === 'all' && (
            <>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  select
                  label="Team Type"
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as TeamType | 'all')}
                >
                  <MenuItem value="all">All Types</MenuItem>
                  <MenuItem value={TeamType.STAFF}>Staff</MenuItem>
                  <MenuItem value={TeamType.VENDOR}>Vendor</MenuItem>
                  <MenuItem value={TeamType.ENTERTAINMENT}>Entertainment</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  select
                  label="Recruiting Status"
                  value={filterRecruiting}
                  onChange={(e) => setFilterRecruiting(e.target.value === 'all' ? 'all' : e.target.value === 'true')}
                >
                  <MenuItem value="all">All Teams</MenuItem>
                  <MenuItem value="true">Recruiting</MenuItem>
                  <MenuItem value="false">Not Recruiting</MenuItem>
                </TextField>
              </Grid>
            </>
          )}
        </Grid>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Grid container spacing={3}>
          {[1, 2, 3, 4].map((i) => (
            <Grid item xs={12} sm={6} md={4} key={i}>
              <Card>
                <CardContent>
                  <Skeleton variant="text" width="60%" height={32} />
                  <Skeleton variant="text" width="40%" />
                  <Skeleton variant="text" />
                  <Skeleton variant="text" />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : filteredTeams.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <GroupsIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No teams found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {currentTab === 'my-teams'
              ? "You haven't joined any teams yet. Browse all teams to find one to join!"
              : 'Try adjusting your filters or search term'}
          </Typography>
          {currentTab === 'my-teams' && (
            <Button
              variant="contained"
              onClick={() => setCurrentTab('all')}
              sx={{ mt: 2 }}
            >
              Browse All Teams
            </Button>
          )}
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {filteredTeams.map((team) => (
            <Grid item xs={12} sm={6} md={4} key={team.id}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  '&:hover': {
                    boxShadow: 4
                  }
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    {getTeamIcon(team.type)}
                    <Typography variant="h6" component="h2" sx={{ ml: 1, fontWeight: 500 }}>
                      {team.name}
                    </Typography>
                  </Box>

                  {team.code && (
                    <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                      Code: {team.code}
                    </Typography>
                  )}

                  <Box sx={{ mb: 2 }}>
                    <Chip
                      label={team.type.toUpperCase()}
                      size="small"
                      color={getTeamColor(team.type)}
                      sx={{ mr: 1 }}
                    />
                    {team.is_recruiting && (
                      <Chip
                        label="Recruiting"
                        size="small"
                        color="success"
                        variant="outlined"
                      />
                    )}
                  </Box>

                  <Typography variant="body2" color="text.secondary" paragraph>
                    {team.description || 'No description available'}
                  </Typography>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <GroupsIcon fontSize="small" sx={{ mr: 0.5, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary">
                        {team.crew_count} crews
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <PeopleIcon fontSize="small" sx={{ mr: 0.5, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary">
                        {team.total_member_count} members
                      </Typography>
                    </Box>
                  </Box>

                  {(team.email || team.phone) && (
                    <Box sx={{ mt: 2 }}>
                      {team.email && (
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                          <EmailIcon fontSize="small" sx={{ mr: 0.5, color: 'text.secondary' }} />
                          <Typography variant="caption" color="text.secondary">
                            {team.email}
                          </Typography>
                        </Box>
                      )}
                      {team.phone && (
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <PhoneIcon fontSize="small" sx={{ mr: 0.5, color: 'text.secondary' }} />
                          <Typography variant="caption" color="text.secondary">
                            {team.phone}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  )}
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    onClick={() => navigate(`/teams/${team.id}`)}
                  >
                    View Details
                  </Button>
                  {team.is_recruiting && user && (
                    <Button
                      size="small"
                      color="primary"
                      onClick={() => navigate(`/teams/${team.id}/apply`)}
                    >
                      Join Team
                    </Button>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {canCreateTeam && (
        <Fab
          color="primary"
          aria-label="add team"
          sx={{ position: 'fixed', bottom: 24, right: 24 }}
          onClick={() => navigate('/teams/new')}
        >
          <AddIcon />
        </Fab>
      )}
    </Container>
  );
};

export default Teams;