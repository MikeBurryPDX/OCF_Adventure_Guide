import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Alert,
  IconButton,
  Divider,
  Chip,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { CreateCrewInput } from '../types/crew.types';

const CreateCrew: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [teams, setTeams] = useState<any[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);

  const [formData, setFormData] = useState<CreateCrewInput>({
    team_id: '',
    name: '',
    code: '',
    description: '',
    max_members: 50,
    crew_lead_id: '',
    crew_lead_delegate_ids: [],
    shift_id: '',
    requirements: [],
    is_active: true,
    is_recruiting: true,
  });

  const [newRequirement, setNewRequirement] = useState('');

  useEffect(() => {
    fetchTeams();
    fetchUsers();
  }, []);

  useEffect(() => {
    if (formData.team_id) {
      const team = teams.find(t => t.id === formData.team_id);
      setSelectedTeam(team);
      // Reset shift and crew code when team changes
      setFormData(prev => ({
        ...prev,
        shift_id: '',
        code: ''
      }));
    }
  }, [formData.team_id, teams]);

  const fetchTeams = async () => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const response = await fetch('http://localhost:4000/api/teams', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setTeams(data.data);
      }
    } catch (error) {
      console.error('Error fetching teams:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/users');
      const data = await response.json();
      if (data.success) {
        // Filter to only staff users
        const staffUsers = data.data.filter((u: any) =>
          ['staff', 'lead', 'admin', 'developer'].includes(u.role)
        );
        setUsers(staffUsers);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleChange = (field: keyof CreateCrewInput) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | any
  ) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addRequirement = () => {
    if (newRequirement.trim()) {
      setFormData(prev => ({
        ...prev,
        requirements: [...(prev.requirements || []), newRequirement.trim()],
      }));
      setNewRequirement('');
    }
  };

  const removeRequirement = (index: number) => {
    setFormData(prev => ({
      ...prev,
      requirements: prev.requirements?.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      if (!token) {
        throw new Error('You must be logged in to create a crew');
      }

      // Validate required fields
      if (!formData.team_id || !formData.name || !formData.description) {
        throw new Error('Please fill in all required fields');
      }

      // Generate crew code if not provided
      if (!formData.code && selectedTeam?.code) {
        const crewCode = formData.name.substring(0, 3).toUpperCase();
        formData.code = `${selectedTeam.code}_${crewCode}`;
      }

      const response = await fetch('http://localhost:4000/api/crews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to create crew');
      }

      const result = await response.json();
      setSuccess(true);

      // Redirect to the new crew's page after a brief delay
      setTimeout(() => {
        navigate(`/crews/${result.data.id}`);
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create crew');
    } finally {
      setLoading(false);
    }
  };

  if (!user || !['staff', 'lead', 'admin', 'developer'].includes(user.role)) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="error">
          You must be logged in as Staff, Lead, Admin, or Developer to create a crew.
        </Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/crews')}
          sx={{ mt: 2 }}
        >
          Back to Crews
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <IconButton onClick={() => navigate('/crews')} sx={{ mr: 2 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1">
            Create New Crew
          </Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            Crew created successfully! Redirecting...
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Team Selection - FIRST FIELD */}
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel>Team</InputLabel>
                <Select
                  value={formData.team_id}
                  label="Team"
                  onChange={handleChange('team_id')}
                  disabled={loading}
                >
                  <MenuItem value="">
                    <em>Select a team</em>
                  </MenuItem>
                  {teams.map(team => (
                    <MenuItem key={team.id} value={team.id}>
                      {team.name} ({team.type}) {team.code && `[${team.code}]`}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Basic Information */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Basic Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>

            <Grid item xs={12} md={8}>
              <TextField
                required
                fullWidth
                label="Crew Name"
                value={formData.name}
                onChange={handleChange('name')}
                disabled={loading || !formData.team_id}
                helperText={!formData.team_id ? 'Select a team first' : 'Must be unique within team'}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Crew Code"
                value={formData.code}
                onChange={handleChange('code')}
                placeholder={selectedTeam?.code ? `${selectedTeam.code}_XXX` : 'XXX'}
                disabled={loading || !formData.team_id}
                helperText={selectedTeam?.code ? `Format: ${selectedTeam.code}_CODE` : 'Format: TEAMCODE_CREWCODE'}
                inputProps={{ maxLength: 15 }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                multiline
                rows={4}
                label="Description"
                value={formData.description}
                onChange={handleChange('description')}
                disabled={loading}
              />
            </Grid>

            {selectedTeam?.category && (
              <Grid item xs={12}>
                <Alert severity="info">
                  Category inherited from team: <strong>{selectedTeam.category}</strong>
                </Alert>
              </Grid>
            )}

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Max Members"
                value={formData.max_members}
                onChange={handleChange('max_members')}
                disabled={loading}
                inputProps={{ min: 1, max: 500 }}
              />
            </Grid>

            {/* Shift Selection */}
            {selectedTeam?.shifts && selectedTeam.shifts.length > 0 && (
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Shift</InputLabel>
                  <Select
                    value={formData.shift_id}
                    onChange={handleChange('shift_id')}
                    label="Shift"
                    disabled={loading}
                  >
                    <MenuItem value="">
                      <em>No specific shift</em>
                    </MenuItem>
                    {selectedTeam.shifts.map((shift: any, index: number) => (
                      <MenuItem key={index} value={shift.name}>
                        {shift.name} ({shift.hours} hours)
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            )}

            {selectedTeam?.pre_post && (
              <Grid item xs={12}>
                <Alert severity="info">
                  This is a PRE/POST team (Early/Late Working Party)
                </Alert>
              </Grid>
            )}

            {/* Contact Information */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Leadership
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Crew Lead</InputLabel>
                <Select
                  value={formData.crew_lead_id}
                  onChange={handleChange('crew_lead_id')}
                  label="Crew Lead"
                  disabled={loading}
                >
                  <MenuItem value="">
                    <em>Select a crew lead</em>
                  </MenuItem>
                  {users.map(user => (
                    <MenuItem key={user.id} value={user.id}>
                      {user.display_name || user.first_name + ' ' + user.last_name} ({user.email})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Crew Lead Delegates</InputLabel>
                <Select
                  multiple
                  value={formData.crew_lead_delegate_ids || []}
                  onChange={handleChange('crew_lead_delegate_ids')}
                  label="Crew Lead Delegates"
                  disabled={loading}
                >
                  {users.map(user => (
                    <MenuItem key={user.id} value={user.id}>
                      {user.display_name || user.first_name + ' ' + user.last_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Requirements */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Requirements
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  fullWidth
                  label="Add Requirement"
                  value={newRequirement}
                  onChange={(e) => setNewRequirement(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addRequirement())}
                  disabled={loading}
                />
                <Button onClick={addRequirement} variant="outlined" disabled={loading}>
                  Add
                </Button>
              </Box>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {formData.requirements?.map((req, index) => (
                  <Chip
                    key={index}
                    label={req}
                    onDelete={() => removeRequirement(index)}
                    disabled={loading}
                  />
                ))}
              </Box>
            </Grid>

            {/* Settings */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Settings
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.is_active}
                    onChange={handleChange('is_active')}
                    disabled={loading}
                  />
                }
                label={formData.is_active ? "Active" : "Inactive"}
              />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {formData.is_active
                  ? "Crew is operational"
                  : "Crew is not currently operational"}
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.is_recruiting}
                    onChange={handleChange('is_recruiting')}
                    disabled={loading}
                  />
                }
                label="Currently Recruiting"
              />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                All crew join requests require approval from the crew lead.
              </Typography>
            </Grid>

            {/* Actions */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 3 }}>
                <Button
                  variant="outlined"
                  startIcon={<CancelIcon />}
                  onClick={() => navigate('/crews')}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  disabled={loading || !formData.team_id}
                >
                  {loading ? 'Creating...' : 'Create Crew'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Container>
  );
};

export default CreateCrew;
