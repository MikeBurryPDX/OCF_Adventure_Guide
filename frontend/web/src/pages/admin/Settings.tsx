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
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Alert,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  CircularProgress,
  Grid,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  ToggleOn as ToggleOnIcon,
  ToggleOff as ToggleOffIcon,
} from '@mui/icons-material';
import adminSettingsService from '../../services/adminSettings.service';
import {
  TeamCategory,
  CreateTeamCategoryInput,
  SystemSetting,
  CreateSystemSettingInput,
  FeatureFlag,
  CreateFeatureFlagInput,
  SystemSettingCategory,
  SystemSettingType,
  RolloutStrategy,
  FeatureFlagEnvironment,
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

export default function Settings() {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  // Team Categories State
  const [categories, setCategories] = useState<TeamCategory[]>([]);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<TeamCategory | null>(null);
  const [categoryForm, setCategoryForm] = useState<CreateTeamCategoryInput>({
    name: '',
    description: '',
    icon: '',
    color: '#1976d2',
    display_order: 0,
    is_active: true,
  });

  // System Settings State
  const [settings, setSettings] = useState<SystemSetting[]>([]);
  const [settingDialogOpen, setSettingDialogOpen] = useState(false);
  const [editingSetting, setEditingSetting] = useState<SystemSetting | null>(null);
  const [settingForm, setSettingForm] = useState<CreateSystemSettingInput>({
    key: '',
    value: '',
    type: 'string',
    description: '',
    category: 'general',
    is_public: false,
    is_editable: true,
  });
  const [settingFilter, setSettingFilter] = useState<SystemSettingCategory | ''>('');

  // Feature Flags State
  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [flagDialogOpen, setFlagDialogOpen] = useState(false);
  const [editingFlag, setEditingFlag] = useState<FeatureFlag | null>(null);
  const [flagForm, setFlagForm] = useState<CreateFeatureFlagInput>({
    name: '',
    key: '',
    description: '',
    is_enabled: false,
    rollout_strategy: 'all',
    environment: 'all',
  });

  useEffect(() => {
    checkAuth();
    loadCategories();
    loadSettings();
    loadFlags();
  }, []);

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

  // ============================================================================
  // Team Categories Functions
  // ============================================================================

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await adminSettingsService.getAllTeamCategories();
      setCategories(data);
    } catch (error: any) {
      showSnackbar(error.response?.data?.error?.message || 'Failed to load categories', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCategorySubmit = async () => {
    try {
      setLoading(true);
      if (editingCategory) {
        await adminSettingsService.updateTeamCategory(editingCategory.id, categoryForm);
        showSnackbar('Category updated successfully', 'success');
      } else {
        await adminSettingsService.createTeamCategory(categoryForm);
        showSnackbar('Category created successfully', 'success');
      }
      setCategoryDialogOpen(false);
      resetCategoryForm();
      loadCategories();
    } catch (error: any) {
      showSnackbar(error.response?.data?.error?.message || 'Failed to save category', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      setLoading(true);
      await adminSettingsService.deleteTeamCategory(id);
      showSnackbar('Category deleted successfully', 'success');
      loadCategories();
    } catch (error: any) {
      showSnackbar(error.response?.data?.error?.message || 'Failed to delete category', 'error');
    } finally {
      setLoading(false);
    }
  };

  const openCategoryDialog = (category?: TeamCategory) => {
    if (category) {
      setEditingCategory(category);
      setCategoryForm({
        name: category.name,
        description: category.description,
        icon: category.icon,
        color: category.color,
        display_order: category.display_order,
        is_active: category.is_active,
      });
    } else {
      resetCategoryForm();
    }
    setCategoryDialogOpen(true);
  };

  const resetCategoryForm = () => {
    setEditingCategory(null);
    setCategoryForm({
      name: '',
      description: '',
      icon: '',
      color: '#1976d2',
      display_order: 0,
      is_active: true,
    });
  };

  // ============================================================================
  // System Settings Functions
  // ============================================================================

  const loadSettings = async () => {
    try {
      setLoading(true);
      const params = settingFilter ? { category: settingFilter } : undefined;
      const data = await adminSettingsService.getAllSystemSettings(params);
      setSettings(data);
    } catch (error: any) {
      showSnackbar(error.response?.data?.error?.message || 'Failed to load settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, [settingFilter]);

  const handleSettingSubmit = async () => {
    try {
      setLoading(true);
      if (editingSetting) {
        await adminSettingsService.updateSystemSetting(editingSetting.key, {
          value: settingForm.value,
          description: settingForm.description,
          category: settingForm.category,
          is_public: settingForm.is_public,
          is_editable: settingForm.is_editable,
        });
        showSnackbar('Setting updated successfully', 'success');
      } else {
        await adminSettingsService.createSystemSetting(settingForm);
        showSnackbar('Setting created successfully', 'success');
      }
      setSettingDialogOpen(false);
      resetSettingForm();
      loadSettings();
    } catch (error: any) {
      showSnackbar(error.response?.data?.error?.message || 'Failed to save setting', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSettingDelete = async (key: string) => {
    if (!window.confirm('Are you sure you want to delete this setting?')) return;
    try {
      setLoading(true);
      await adminSettingsService.deleteSystemSetting(key);
      showSnackbar('Setting deleted successfully', 'success');
      loadSettings();
    } catch (error: any) {
      showSnackbar(error.response?.data?.error?.message || 'Failed to delete setting', 'error');
    } finally {
      setLoading(false);
    }
  };

  const openSettingDialog = (setting?: SystemSetting) => {
    if (setting) {
      setEditingSetting(setting);
      setSettingForm({
        key: setting.key,
        value: setting.value,
        type: setting.type,
        description: setting.description,
        category: setting.category,
        is_public: setting.is_public,
        is_editable: setting.is_editable,
      });
    } else {
      resetSettingForm();
    }
    setSettingDialogOpen(true);
  };

  const resetSettingForm = () => {
    setEditingSetting(null);
    setSettingForm({
      key: '',
      value: '',
      type: 'string',
      description: '',
      category: 'general',
      is_public: false,
      is_editable: true,
    });
  };

  // ============================================================================
  // Feature Flags Functions
  // ============================================================================

  const loadFlags = async () => {
    try {
      setLoading(true);
      const data = await adminSettingsService.getAllFeatureFlags();
      setFlags(data);
    } catch (error: any) {
      showSnackbar(error.response?.data?.error?.message || 'Failed to load feature flags', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFlagSubmit = async () => {
    try {
      setLoading(true);
      if (editingFlag) {
        await adminSettingsService.updateFeatureFlag(editingFlag.key, flagForm);
        showSnackbar('Feature flag updated successfully', 'success');
      } else {
        await adminSettingsService.createFeatureFlag(flagForm);
        showSnackbar('Feature flag created successfully', 'success');
      }
      setFlagDialogOpen(false);
      resetFlagForm();
      loadFlags();
    } catch (error: any) {
      showSnackbar(error.response?.data?.error?.message || 'Failed to save feature flag', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFlagToggle = async (key: string) => {
    try {
      await adminSettingsService.toggleFeatureFlag(key);
      showSnackbar('Feature flag toggled successfully', 'success');
      loadFlags();
    } catch (error: any) {
      showSnackbar(error.response?.data?.error?.message || 'Failed to toggle feature flag', 'error');
    }
  };

  const handleFlagDelete = async (key: string) => {
    if (!window.confirm('Are you sure you want to delete this feature flag?')) return;
    try {
      setLoading(true);
      await adminSettingsService.deleteFeatureFlag(key);
      showSnackbar('Feature flag deleted successfully', 'success');
      loadFlags();
    } catch (error: any) {
      showSnackbar(error.response?.data?.error?.message || 'Failed to delete feature flag', 'error');
    } finally {
      setLoading(false);
    }
  };

  const openFlagDialog = (flag?: FeatureFlag) => {
    if (flag) {
      setEditingFlag(flag);
      setFlagForm({
        name: flag.name,
        key: flag.key,
        description: flag.description,
        is_enabled: flag.is_enabled,
        rollout_strategy: flag.rollout_strategy,
        rollout_config: flag.rollout_config,
        environment: flag.environment,
        start_date: flag.start_date,
        end_date: flag.end_date,
      });
    } else {
      resetFlagForm();
    }
    setFlagDialogOpen(true);
  };

  const resetFlagForm = () => {
    setEditingFlag(null);
    setFlagForm({
      name: '',
      key: '',
      description: '',
      is_enabled: false,
      rollout_strategy: 'all',
      environment: 'all',
    });
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/admin')} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4">Admin Settings</Typography>
      </Box>

      <Paper sx={{ width: '100%' }}>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab label="Team Categories" />
          <Tab label="System Settings" />
          <Tab label="Feature Flags" />
        </Tabs>

        {/* Team Categories Tab */}
        <TabPanel value={tabValue} index={0}>
          <Box sx={{ mb: 2 }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => openCategoryDialog()}
            >
              Add Category
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Icon</TableCell>
                  <TableCell>Color</TableCell>
                  <TableCell>Order</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading && categories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : categories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      No categories found
                    </TableCell>
                  </TableRow>
                ) : (
                  categories.map((category) => (
                    <TableRow key={category.id}>
                      <TableCell>{category.name}</TableCell>
                      <TableCell>{category.description}</TableCell>
                      <TableCell>{category.icon}</TableCell>
                      <TableCell>
                        <Box
                          sx={{
                            width: 30,
                            height: 30,
                            backgroundColor: category.color,
                            borderRadius: 1,
                          }}
                        />
                      </TableCell>
                      <TableCell>{category.display_order}</TableCell>
                      <TableCell>
                        <Chip
                          label={category.is_active ? 'Active' : 'Inactive'}
                          color={category.is_active ? 'success' : 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => openCategoryDialog(category)}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleCategoryDelete(category.id)}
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
        </TabPanel>

        {/* System Settings Tab */}
        <TabPanel value={tabValue} index={1}>
          <Box sx={{ mb: 2, display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => openSettingDialog()}
            >
              Add Setting
            </Button>
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel>Filter by Category</InputLabel>
              <Select
                value={settingFilter}
                onChange={(e) => setSettingFilter(e.target.value as SystemSettingCategory | '')}
                label="Filter by Category"
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="general">General</MenuItem>
                <MenuItem value="email">Email</MenuItem>
                <MenuItem value="security">Security</MenuItem>
                <MenuItem value="features">Features</MenuItem>
                <MenuItem value="notifications">Notifications</MenuItem>
                <MenuItem value="maps">Maps</MenuItem>
                <MenuItem value="storage">Storage</MenuItem>
              </Select>
            </FormControl>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Key</TableCell>
                  <TableCell>Value</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Public</TableCell>
                  <TableCell>Editable</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading && settings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : settings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      No settings found
                    </TableCell>
                  </TableRow>
                ) : (
                  settings.map((setting) => (
                    <TableRow key={setting.id}>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {setting.key}
                        </Typography>
                        {setting.description && (
                          <Typography variant="caption" color="text.secondary">
                            {setting.description}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{
                            maxWidth: 200,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {setting.value}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={setting.type} size="small" />
                      </TableCell>
                      <TableCell>
                        <Chip label={setting.category} size="small" color="primary" />
                      </TableCell>
                      <TableCell>
                        {setting.is_public ? <Chip label="Yes" size="small" color="success" /> : <Chip label="No" size="small" />}
                      </TableCell>
                      <TableCell>
                        {setting.is_editable ? <Chip label="Yes" size="small" color="success" /> : <Chip label="No" size="small" />}
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => openSettingDialog(setting)}
                          disabled={!setting.is_editable}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleSettingDelete(setting.key)}
                          disabled={!setting.is_editable}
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
        </TabPanel>

        {/* Feature Flags Tab */}
        <TabPanel value={tabValue} index={2}>
          <Box sx={{ mb: 2 }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => openFlagDialog()}
            >
              Add Feature Flag
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Key</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Strategy</TableCell>
                  <TableCell>Environment</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading && flags.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : flags.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      No feature flags found
                    </TableCell>
                  </TableRow>
                ) : (
                  flags.map((flag) => (
                    <TableRow key={flag.id}>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {flag.name}
                        </Typography>
                        {flag.description && (
                          <Typography variant="caption" color="text.secondary">
                            {flag.description}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontFamily="monospace">
                          {flag.key}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={flag.is_enabled ? 'Enabled' : 'Disabled'}
                          color={flag.is_enabled ? 'success' : 'default'}
                          size="small"
                          icon={flag.is_enabled ? <ToggleOnIcon /> : <ToggleOffIcon />}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip label={flag.rollout_strategy} size="small" />
                      </TableCell>
                      <TableCell>
                        <Chip label={flag.environment} size="small" color="primary" />
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => handleFlagToggle(flag.key)}
                          color={flag.is_enabled ? 'success' : 'default'}
                        >
                          {flag.is_enabled ? <ToggleOnIcon /> : <ToggleOffIcon />}
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => openFlagDialog(flag)}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleFlagDelete(flag.key)}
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
        </TabPanel>
      </Paper>

      {/* Category Dialog */}
      <Dialog open={categoryDialogOpen} onClose={() => setCategoryDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingCategory ? 'Edit Category' : 'Add Category'}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Name"
              value={categoryForm.name}
              onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Description"
              value={categoryForm.description}
              onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
              fullWidth
              multiline
              rows={3}
            />
            <TextField
              label="Icon"
              value={categoryForm.icon}
              onChange={(e) => setCategoryForm({ ...categoryForm, icon: e.target.value })}
              fullWidth
            />
            <TextField
              label="Color"
              type="color"
              value={categoryForm.color}
              onChange={(e) => setCategoryForm({ ...categoryForm, color: e.target.value })}
              fullWidth
            />
            <TextField
              label="Display Order"
              type="number"
              value={categoryForm.display_order}
              onChange={(e) => setCategoryForm({ ...categoryForm, display_order: Number(e.target.value) })}
              fullWidth
            />
            <FormControlLabel
              control={
                <Switch
                  checked={categoryForm.is_active}
                  onChange={(e) => setCategoryForm({ ...categoryForm, is_active: e.target.checked })}
                />
              }
              label="Active"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCategoryDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleCategorySubmit}
            variant="contained"
            disabled={!categoryForm.name || loading}
            startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Setting Dialog */}
      <Dialog open={settingDialogOpen} onClose={() => setSettingDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingSetting ? 'Edit Setting' : 'Add Setting'}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Key"
              value={settingForm.key}
              onChange={(e) => setSettingForm({ ...settingForm, key: e.target.value })}
              fullWidth
              required
              disabled={!!editingSetting}
            />
            <TextField
              label="Value"
              value={settingForm.value}
              onChange={(e) => setSettingForm({ ...settingForm, value: e.target.value })}
              fullWidth
              required
              multiline
              rows={3}
            />
            <FormControl fullWidth>
              <InputLabel>Type</InputLabel>
              <Select
                value={settingForm.type}
                onChange={(e) => setSettingForm({ ...settingForm, type: e.target.value as SystemSettingType })}
                label="Type"
              >
                <MenuItem value="string">String</MenuItem>
                <MenuItem value="number">Number</MenuItem>
                <MenuItem value="boolean">Boolean</MenuItem>
                <MenuItem value="json">JSON</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={settingForm.category}
                onChange={(e) => setSettingForm({ ...settingForm, category: e.target.value as SystemSettingCategory })}
                label="Category"
              >
                <MenuItem value="general">General</MenuItem>
                <MenuItem value="email">Email</MenuItem>
                <MenuItem value="security">Security</MenuItem>
                <MenuItem value="features">Features</MenuItem>
                <MenuItem value="notifications">Notifications</MenuItem>
                <MenuItem value="maps">Maps</MenuItem>
                <MenuItem value="storage">Storage</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Description"
              value={settingForm.description}
              onChange={(e) => setSettingForm({ ...settingForm, description: e.target.value })}
              fullWidth
              multiline
              rows={2}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={settingForm.is_public}
                  onChange={(e) => setSettingForm({ ...settingForm, is_public: e.target.checked })}
                />
              }
              label="Public (accessible without authentication)"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={settingForm.is_editable}
                  onChange={(e) => setSettingForm({ ...settingForm, is_editable: e.target.checked })}
                />
              }
              label="Editable"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSettingDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleSettingSubmit}
            variant="contained"
            disabled={!settingForm.key || !settingForm.value || loading}
            startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Feature Flag Dialog */}
      <Dialog open={flagDialogOpen} onClose={() => setFlagDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editingFlag ? 'Edit Feature Flag' : 'Add Feature Flag'}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Name"
                  value={flagForm.name}
                  onChange={(e) => setFlagForm({ ...flagForm, name: e.target.value })}
                  fullWidth
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Key"
                  value={flagForm.key}
                  onChange={(e) => setFlagForm({ ...flagForm, key: e.target.value })}
                  fullWidth
                  required
                  disabled={!!editingFlag}
                />
              </Grid>
            </Grid>
            <TextField
              label="Description"
              value={flagForm.description}
              onChange={(e) => setFlagForm({ ...flagForm, description: e.target.value })}
              fullWidth
              multiline
              rows={2}
            />
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Rollout Strategy</InputLabel>
                  <Select
                    value={flagForm.rollout_strategy}
                    onChange={(e) => setFlagForm({ ...flagForm, rollout_strategy: e.target.value as RolloutStrategy })}
                    label="Rollout Strategy"
                  >
                    <MenuItem value="all">All Users</MenuItem>
                    <MenuItem value="percentage">Percentage</MenuItem>
                    <MenuItem value="whitelist">Whitelist</MenuItem>
                    <MenuItem value="beta">Beta Teams</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Environment</InputLabel>
                  <Select
                    value={flagForm.environment}
                    onChange={(e) => setFlagForm({ ...flagForm, environment: e.target.value as FeatureFlagEnvironment })}
                    label="Environment"
                  >
                    <MenuItem value="all">All</MenuItem>
                    <MenuItem value="development">Development</MenuItem>
                    <MenuItem value="staging">Staging</MenuItem>
                    <MenuItem value="production">Production</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            <FormControlLabel
              control={
                <Switch
                  checked={flagForm.is_enabled}
                  onChange={(e) => setFlagForm({ ...flagForm, is_enabled: e.target.checked })}
                />
              }
              label="Enabled"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFlagDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleFlagSubmit}
            variant="contained"
            disabled={!flagForm.name || !flagForm.key || loading}
            startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
          >
            Save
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
