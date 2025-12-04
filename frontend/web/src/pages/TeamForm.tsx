import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Paper,
  TextField,
  Button,
  Grid,
  MenuItem,
  Alert,
  FormControlLabel,
  Switch,
  CircularProgress
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon
} from '@mui/icons-material';
import teamService from '../services/team.service';
import { Team, CreateTeamInput, UpdateTeamInput, TeamType, ShiftConfig } from '../types/team.types';
import { useAuth } from '../contexts/AuthContext';

const TeamForm: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEdit = !!id;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [shifts, setShifts] = useState<ShiftConfig[]>([{ name: 'Default', hours: 6 }]);
  const [formData, setFormData] = useState<CreateTeamInput>({
    name: '',
    type: TeamType.STAFF,
    description: '',
    code: '',
    category: '',
    email: '',
    phone: '',
    is_active: true,
    max_team_size: null,
    requires_approval: true,
    shifts: [{ name: 'Default', hours: 6 }],
    pre_post: false,
    team_lead_id: '',
    team_lead_delegate_ids: []
  });

  // Check permissions
  const canCreateOrEdit = user && [
    'admin',
    'developer',
    'staff_admin',
    'vendor_admin',
    'entertainment_admin'
  ].includes(user.role);

  useEffect(() => {
    if (!canCreateOrEdit) {
      navigate('/teams');
      return;
    }

    // Fetch available users
    fetchUsers();

    if (isEdit && id) {
      loadTeam();
    }
  }, [id, canCreateOrEdit]);

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/users');
      const data = await response.json();
      if (data.success) {
        setUsers(data.data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const loadTeam = async () => {
    try {
      setLoading(true);
      setError(null);
      const team = await teamService.getTeam(id!);

      // Check if user can edit this specific team type
      const canEditThisTeam =
        user?.role === 'admin' ||
        user?.role === 'developer' ||
        (team.type === TeamType.STAFF && user?.role === 'staff_admin') ||
        (team.type === TeamType.VENDOR && user?.role === 'vendor_admin') ||
        (team.type === TeamType.ENTERTAINMENT && user?.role === 'entertainment_admin');

      if (!canEditThisTeam) {
        setError('You do not have permission to edit this team');
        setTimeout(() => navigate('/teams'), 2000);
        return;
      }

      setFormData({
        name: team.name,
        type: team.type,
        description: team.description || '',
        code: team.code || '',
        category: team.category || '',
        email: team.email || '',
        phone: team.phone || '',
        is_active: team.is_active,
        max_team_size: team.max_team_size,
        requires_approval: team.requires_approval,
        shifts: team.shifts || [{ name: 'Default', hours: 6 }],
        pre_post: team.pre_post || false,
        team_lead_id: team.team_lead_id || '',
        team_lead_delegate_ids: team.team_lead_delegate_ids || []
      });
      setShifts(team.shifts || [{ name: 'Default', hours: 6 }]);
    } catch (err: any) {
      console.error('Error loading team:', err);
      setError(err.response?.data?.error?.message || 'Failed to load team');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.name.trim()) {
      setError('Team name is required');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      if (isEdit) {
        // For updates, only send changed fields
        const updateData: UpdateTeamInput = {};
        Object.keys(formData).forEach((key) => {
          const value = (formData as any)[key];
          if (value !== null && value !== '') {
            (updateData as any)[key] = value;
          }
        });
        await teamService.updateTeam(id!, updateData);
      } else {
        const result = await teamService.createTeam(formData);
        navigate(`/teams/${result.id}`);
        return;
      }

      navigate(`/teams/${id}`);
    } catch (err: any) {
      console.error('Error saving team:', err);
      setError(err.response?.data?.error?.message || 'Failed to save team');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field: keyof CreateTeamInput) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = event.target.type === 'checkbox'
      ? (event.target as HTMLInputElement).checked
      : event.target.value;

    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNumberChange = (field: keyof CreateTeamInput) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = event.target.value ? parseInt(event.target.value) : null;
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Determine which team types the user can create/edit
  const getAvailableTeamTypes = () => {
    if (user?.role === 'admin' || user?.role === 'developer') {
      return [TeamType.STAFF, TeamType.VENDOR, TeamType.ENTERTAINMENT];
    }
    if (user?.role === 'staff_admin') return [TeamType.STAFF];
    if (user?.role === 'vendor_admin') return [TeamType.VENDOR];
    if (user?.role === 'entertainment_admin') return [TeamType.ENTERTAINMENT];
    return [];
  };

  const availableTeamTypes = getAvailableTeamTypes();

  const getAvailableUsers = () => {
    // Filter users based on team type and user role
    // Allow any staff user to manage teams, plus admins
    if (formData.type === TeamType.STAFF) {
      return users.filter(u =>
        u.role === 'admin' ||
        u.role === 'staff_admin' ||
        u.role === 'staff'
      );
    } else if (formData.type === TeamType.VENDOR) {
      return users.filter(u =>
        u.role === 'admin' ||
        u.role === 'vendor_admin' ||
        u.role === 'staff'
      );
    } else if (formData.type === TeamType.ENTERTAINMENT) {
      return users.filter(u =>
        u.role === 'admin' ||
        u.role === 'entertainment_admin' ||
        u.role === 'staff'
      );
    }
    return users.filter(u => u.role === 'admin');
  };

  const getCategoryOptions = () => {
    switch (formData.type) {
      case TeamType.STAFF:
        return ['Operations', 'Security', 'Medical', 'Logistics', 'Communications', 'Other'];
      case TeamType.VENDOR:
        return ['Food', 'Crafts', 'Merchandise', 'Services', 'Other'];
      case TeamType.ENTERTAINMENT:
        return ['Music', 'Performance', 'Visual Arts', 'Interactive', 'Other'];
      default:
        return [];
    }
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(isEdit ? `/teams/${id}` : '/teams')}
        sx={{ mb: 2 }}
      >
        Back to {isEdit ? 'Team Details' : 'Teams'}
      </Button>

      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
          {isEdit ? 'Edit Team' : 'Create New Team'}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                required
                label="Team Name"
                value={formData.name}
                onChange={handleChange('name')}
                disabled={saving}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Team Code"
                value={formData.code}
                onChange={handleChange('code')}
                disabled={saving}
                helperText="Short identifier (e.g., OPS, SEC)"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                required
                label="Team Type"
                value={formData.type}
                onChange={handleChange('type')}
                disabled={saving || isEdit}
              >
                {availableTeamTypes.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                label="Category"
                value={formData.category}
                onChange={handleChange('category')}
                disabled={saving}
              >
                <MenuItem value="">None</MenuItem>
                {getCategoryOptions().map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Description"
                value={formData.description}
                onChange={handleChange('description')}
                disabled={saving}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                select
                label="Assign Team Lead"
                value={formData.team_lead_id || ''}
                onChange={handleChange('team_lead_id')}
                disabled={saving}
                helperText="Select the primary team lead"
              >
                <MenuItem value="">None</MenuItem>
                {getAvailableUsers().map((user) => (
                  <MenuItem key={user.id} value={user.id}>
                    {user.display_name} ({user.email})
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                select
                SelectProps={{
                  multiple: true
                }}
                label="Team Lead Delegates"
                value={formData.team_lead_delegate_ids || []}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  team_lead_delegate_ids: (e.target.value as unknown) as string[]
                }))}
                disabled={saving}
                helperText="Select users who can act as delegates for the team lead"
              >
                {getAvailableUsers().map((user) => (
                  <MenuItem key={user.id} value={user.id}>
                    {user.display_name} ({user.email})
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Max Team Size"
                value={formData.max_team_size || ''}
                onChange={handleNumberChange('max_team_size')}
                disabled={saving}
                helperText="Leave empty for unlimited"
                InputProps={{ inputProps: { min: 1 } }}
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Shift Configuration
              </Typography>
              {shifts.map((shift, index) => (
                <Box key={index} sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
                  <TextField
                    label="Shift Name"
                    value={shift.name}
                    onChange={(e) => {
                      const newShifts = [...shifts];
                      newShifts[index].name = e.target.value;
                      setShifts(newShifts);
                      setFormData(prev => ({ ...prev, shifts: newShifts }));
                    }}
                    disabled={saving}
                    sx={{ flex: 2 }}
                  />
                  <TextField
                    type="number"
                    label="Hours"
                    value={shift.hours}
                    onChange={(e) => {
                      const newShifts = [...shifts];
                      newShifts[index].hours = parseInt(e.target.value) || 0;
                      setShifts(newShifts);
                      setFormData(prev => ({ ...prev, shifts: newShifts }));
                    }}
                    disabled={saving}
                    InputProps={{ inputProps: { min: 1, max: 12 } }}
                    sx={{ flex: 1 }}
                  />
                  <Button
                    variant="outlined"
                    color="error"
                    onClick={() => {
                      if (shifts.length > 1) {
                        const newShifts = shifts.filter((_, i) => i !== index);
                        setShifts(newShifts);
                        setFormData(prev => ({ ...prev, shifts: newShifts }));
                      }
                    }}
                    disabled={saving || shifts.length === 1}
                  >
                    Remove
                  </Button>
                </Box>
              ))}
              <Button
                variant="outlined"
                onClick={() => {
                  const newShifts = [...shifts, { name: `Shift ${shifts.length + 1}`, hours: 6 }];
                  setShifts(newShifts);
                  setFormData(prev => ({ ...prev, shifts: newShifts }));
                }}
                disabled={saving}
              >
                Add Shift
              </Button>
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.is_active}
                      onChange={handleChange('is_active')}
                      disabled={saving}
                    />
                  }
                  label="Team is Active"
                />

                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.pre_post || false}
                      onChange={handleChange('pre_post')}
                      disabled={saving}
                    />
                  }
                  label="PRE/POST Team (Early/Late Working Party)"
                />

                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.requires_approval}
                      onChange={handleChange('requires_approval')}
                      disabled={saving}
                    />
                  }
                  label="Require Approval for New Members"
                />
              </Box>
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button
                  variant="outlined"
                  onClick={() => navigate(isEdit ? `/teams/${id}` : '/teams')}
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : (isEdit ? 'Save Changes' : 'Create Team')}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Container>
  );
};

export default TeamForm;