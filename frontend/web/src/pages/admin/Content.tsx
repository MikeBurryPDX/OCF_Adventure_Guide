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
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Publish as PublishIcon,
  Unpublished as UnpublishedIcon,
  Refresh as RefreshIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import adminContentService from '../../services/adminContent.service';
import {
  ContentItem,
  CreateContentItemInput,
  UpdateContentItemInput,
  POI,
  CreatePOIInput,
  UpdatePOIInput,
  ContentStatistics,
  ContentType,
  ContentStatus,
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

export default function Content() {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  // Content Statistics
  const [stats, setStats] = useState<ContentStatistics | null>(null);

  // Content Items State
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [contentFilter, setContentFilter] = useState<{ type: ContentType | ''; status: ContentStatus | '' }>({
    type: '',
    status: '',
  });
  const [contentDialogOpen, setContentDialogOpen] = useState(false);
  const [editingContent, setEditingContent] = useState<ContentItem | null>(null);
  const [contentForm, setContentForm] = useState<CreateContentItemInput>({
    type: 'announcement',
    title: '',
    slug: '',
    content: '',
    excerpt: '',
    status: 'draft',
    category: '',
    target_roles: [],
  });

  // POI State
  const [pois, setPois] = useState<POI[]>([]);
  const [poiDialogOpen, setPoiDialogOpen] = useState(false);
  const [editingPoi, setEditingPoi] = useState<POI | null>(null);
  const [poiForm, setPoiForm] = useState<CreatePOIInput>({
    name: '',
    category: '',
    description: '',
    location: {
      type: 'Point',
      coordinates: [0, 0],
    },
    is_active: true,
  });

  useEffect(() => {
    checkAuth();
    loadStats();
    loadContent();
    loadPOIs();
  }, []);

  useEffect(() => {
    loadContent();
  }, [contentFilter]);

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
      const data = await adminContentService.getContentStatistics();
      setStats(data);
    } catch (error: any) {
      console.error('Error loading content stats:', error);
    }
  };

  // ============================================================================
  // Content Items Functions
  // ============================================================================

  const loadContent = async () => {
    try {
      setLoading(true);
      const params = {
        type: contentFilter.type || undefined,
        status: contentFilter.status || undefined,
      };
      const data = await adminContentService.getAllContentItems(params);
      setContentItems(data.items);
    } catch (error: any) {
      showSnackbar('Failed to load content items', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleContentSubmit = async () => {
    try {
      setLoading(true);
      if (editingContent) {
        await adminContentService.updateContentItem(editingContent.id, contentForm as UpdateContentItemInput);
        showSnackbar('Content updated successfully', 'success');
      } else {
        await adminContentService.createContentItem(contentForm);
        showSnackbar('Content created successfully', 'success');
      }
      setContentDialogOpen(false);
      resetContentForm();
      loadContent();
      loadStats();
    } catch (error: any) {
      showSnackbar(error.response?.data?.error?.message || 'Failed to save content', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePublishContent = async (id: string, currentStatus: ContentStatus) => {
    try {
      if (currentStatus === 'published') {
        await adminContentService.unpublishContentItem(id);
        showSnackbar('Content unpublished successfully', 'success');
      } else {
        await adminContentService.publishContentItem(id);
        showSnackbar('Content published successfully', 'success');
      }
      loadContent();
      loadStats();
    } catch (error: any) {
      showSnackbar('Failed to update content status', 'error');
    }
  };

  const handleDeleteContent = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this content item?')) return;
    try {
      await adminContentService.deleteContentItem(id);
      showSnackbar('Content deleted successfully', 'success');
      loadContent();
      loadStats();
    } catch (error: any) {
      showSnackbar('Failed to delete content', 'error');
    }
  };

  const openContentDialog = (content?: ContentItem) => {
    if (content) {
      setEditingContent(content);
      setContentForm({
        type: content.type,
        title: content.title,
        slug: content.slug,
        content: content.content,
        excerpt: content.excerpt,
        status: content.status,
        category: content.category,
        target_roles: content.target_roles || [],
      });
    } else {
      resetContentForm();
    }
    setContentDialogOpen(true);
  };

  const resetContentForm = () => {
    setEditingContent(null);
    setContentForm({
      type: 'announcement',
      title: '',
      slug: '',
      content: '',
      excerpt: '',
      status: 'draft',
      category: '',
      target_roles: [],
    });
  };

  const getContentStatusColor = (status: ContentStatus) => {
    switch (status) {
      case 'published':
        return 'success';
      case 'draft':
        return 'warning';
      default:
        return 'default';
    }
  };

  // ============================================================================
  // POI Functions
  // ============================================================================

  const loadPOIs = async () => {
    try {
      setLoading(true);
      const data = await adminContentService.getAllPOIs();
      setPois(data);
    } catch (error: any) {
      showSnackbar('Failed to load POIs', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePOISubmit = async () => {
    try {
      setLoading(true);
      if (editingPoi) {
        await adminContentService.updatePOI(editingPoi.id, poiForm as UpdatePOIInput);
        showSnackbar('POI updated successfully', 'success');
      } else {
        await adminContentService.createPOI(poiForm);
        showSnackbar('POI created successfully', 'success');
      }
      setPoiDialogOpen(false);
      resetPoiForm();
      loadPOIs();
      loadStats();
    } catch (error: any) {
      showSnackbar(error.response?.data?.error?.message || 'Failed to save POI', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePOI = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this POI?')) return;
    try {
      await adminContentService.deletePOI(id);
      showSnackbar('POI deleted successfully', 'success');
      loadPOIs();
      loadStats();
    } catch (error: any) {
      showSnackbar('Failed to delete POI', 'error');
    }
  };

  const openPoiDialog = (poi?: POI) => {
    if (poi) {
      setEditingPoi(poi);
      setPoiForm({
        name: poi.name,
        category: poi.category,
        description: poi.description,
        location: poi.location,
        is_active: poi.is_active,
      });
    } else {
      resetPoiForm();
    }
    setPoiDialogOpen(true);
  };

  const resetPoiForm = () => {
    setEditingPoi(null);
    setPoiForm({
      name: '',
      category: '',
      description: '',
      location: {
        type: 'Point',
        coordinates: [0, 0],
      },
      is_active: true,
    });
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton onClick={() => navigate('/admin')} sx={{ mr: 2 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4">Content Management</Typography>
        </Box>
        <IconButton onClick={() => { loadContent(); loadPOIs(); loadStats(); }}>
          <RefreshIcon />
        </IconButton>
      </Box>

      {/* Content Statistics */}
      {stats && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Total Content Items
                </Typography>
                <Typography variant="h4">{stats.total_items}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Published
                </Typography>
                <Typography variant="h4" color="success.main">
                  {stats.published_items}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Drafts
                </Typography>
                <Typography variant="h4" color="warning.main">
                  {stats.draft_items}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Active POIs
                </Typography>
                <Typography variant="h4">{stats.active_pois}</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      <Paper sx={{ width: '100%' }}>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab label="Announcements" />
          <Tab label="FAQs" />
          <Tab label="Pages" />
          <Tab label="Points of Interest" />
        </Tabs>

        {/* Announcements Tab */}
        <TabPanel value={tabValue} index={0}>
          <Box sx={{ mb: 2, display: 'flex', gap: 2 }}>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => {
              setContentForm({ ...contentForm, type: 'announcement' });
              openContentDialog();
            }}>
              Add Announcement
            </Button>
            <FormControl sx={{ minWidth: 150 }}>
              <InputLabel>Status</InputLabel>
              <Select
                value={contentFilter.status}
                onChange={(e) => setContentFilter({ ...contentFilter, status: e.target.value as ContentStatus | '' })}
                label="Status"
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="draft">Draft</MenuItem>
                <MenuItem value="published">Published</MenuItem>
                <MenuItem value="archived">Archived</MenuItem>
              </Select>
            </FormControl>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Title</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : contentItems.filter(item => item.type === 'announcement').length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No announcements found
                    </TableCell>
                  </TableRow>
                ) : (
                  contentItems.filter(item => item.type === 'announcement').map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {item.title}
                        </Typography>
                        {item.excerpt && (
                          <Typography variant="caption" color="text.secondary">
                            {item.excerpt}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>{item.category || 'N/A'}</TableCell>
                      <TableCell>
                        <Chip label={item.status} color={getContentStatusColor(item.status)} size="small" />
                      </TableCell>
                      <TableCell>
                        {format(new Date(item.created_at), 'MMM dd, yyyy')}
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" onClick={() => openContentDialog(item)}>
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          color={item.status === 'published' ? 'warning' : 'success'}
                          onClick={() => handlePublishContent(item.id, item.status)}
                        >
                          {item.status === 'published' ? <UnpublishedIcon /> : <PublishIcon />}
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDeleteContent(item.id)}>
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

        {/* FAQs Tab */}
        <TabPanel value={tabValue} index={1}>
          <Box sx={{ mb: 2, display: 'flex', gap: 2 }}>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => {
              setContentForm({ ...contentForm, type: 'faq' });
              openContentDialog();
            }}>
              Add FAQ
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Question</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : contentItems.filter(item => item.type === 'faq').length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      No FAQs found
                    </TableCell>
                  </TableRow>
                ) : (
                  contentItems.filter(item => item.type === 'faq').map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {item.title}
                        </Typography>
                      </TableCell>
                      <TableCell>{item.category || 'N/A'}</TableCell>
                      <TableCell>
                        <Chip label={item.status} color={getContentStatusColor(item.status)} size="small" />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" onClick={() => openContentDialog(item)}>
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          color={item.status === 'published' ? 'warning' : 'success'}
                          onClick={() => handlePublishContent(item.id, item.status)}
                        >
                          {item.status === 'published' ? <UnpublishedIcon /> : <PublishIcon />}
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDeleteContent(item.id)}>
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

        {/* Pages Tab */}
        <TabPanel value={tabValue} index={2}>
          <Box sx={{ mb: 2, display: 'flex', gap: 2 }}>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => {
              setContentForm({ ...contentForm, type: 'page' });
              openContentDialog();
            }}>
              Add Page
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Title</TableCell>
                  <TableCell>Slug</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : contentItems.filter(item => item.type === 'page').length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      No pages found
                    </TableCell>
                  </TableRow>
                ) : (
                  contentItems.filter(item => item.type === 'page').map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {item.title}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontFamily="monospace">
                          {item.slug}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={item.status} color={getContentStatusColor(item.status)} size="small" />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" onClick={() => openContentDialog(item)}>
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          color={item.status === 'published' ? 'warning' : 'success'}
                          onClick={() => handlePublishContent(item.id, item.status)}
                        >
                          {item.status === 'published' ? <UnpublishedIcon /> : <PublishIcon />}
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDeleteContent(item.id)}>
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

        {/* POIs Tab */}
        <TabPanel value={tabValue} index={3}>
          <Box sx={{ mb: 2 }}>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => openPoiDialog()}>
              Add POI
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : pois.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No POIs found
                    </TableCell>
                  </TableRow>
                ) : (
                  pois.map((poi) => (
                    <TableRow key={poi.id}>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {poi.name}
                        </Typography>
                        {poi.description && (
                          <Typography variant="caption" color="text.secondary">
                            {poi.description}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>{poi.category}</TableCell>
                      <TableCell>
                        <Typography variant="body2" fontFamily="monospace">
                          {poi.location.coordinates[1].toFixed(6)}, {poi.location.coordinates[0].toFixed(6)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={poi.is_active ? 'Active' : 'Inactive'}
                          color={poi.is_active ? 'success' : 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" onClick={() => openPoiDialog(poi)}>
                          <EditIcon />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDeletePOI(poi.id)}>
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

      {/* Content Item Dialog */}
      <Dialog open={contentDialogOpen} onClose={() => setContentDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editingContent ? 'Edit Content' : 'Create Content'}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Title"
              value={contentForm.title}
              onChange={(e) => setContentForm({ ...contentForm, title: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Slug"
              value={contentForm.slug}
              onChange={(e) => setContentForm({ ...contentForm, slug: e.target.value })}
              fullWidth
              required
              helperText="URL-friendly identifier (e.g., my-announcement)"
            />
            <TextField
              label="Excerpt"
              value={contentForm.excerpt}
              onChange={(e) => setContentForm({ ...contentForm, excerpt: e.target.value })}
              fullWidth
              multiline
              rows={2}
            />
            <TextField
              label="Content"
              value={contentForm.content}
              onChange={(e) => setContentForm({ ...contentForm, content: e.target.value })}
              fullWidth
              required
              multiline
              rows={8}
            />
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={contentForm.status}
                    onChange={(e) => setContentForm({ ...contentForm, status: e.target.value as ContentStatus })}
                    label="Status"
                  >
                    <MenuItem value="draft">Draft</MenuItem>
                    <MenuItem value="published">Published</MenuItem>
                    <MenuItem value="archived">Archived</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Category"
                  value={contentForm.category}
                  onChange={(e) => setContentForm({ ...contentForm, category: e.target.value })}
                  fullWidth
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setContentDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleContentSubmit}
            variant="contained"
            disabled={!contentForm.title || !contentForm.slug || !contentForm.content || loading}
            startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* POI Dialog */}
      <Dialog open={poiDialogOpen} onClose={() => setPoiDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingPoi ? 'Edit POI' : 'Create POI'}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Name"
              value={poiForm.name}
              onChange={(e) => setPoiForm({ ...poiForm, name: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Category"
              value={poiForm.category}
              onChange={(e) => setPoiForm({ ...poiForm, category: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Description"
              value={poiForm.description}
              onChange={(e) => setPoiForm({ ...poiForm, description: e.target.value })}
              fullWidth
              multiline
              rows={3}
            />
            <TextField
              label="Latitude"
              type="number"
              value={poiForm.location.coordinates[1]}
              onChange={(e) =>
                setPoiForm({
                  ...poiForm,
                  location: {
                    ...poiForm.location,
                    coordinates: [poiForm.location.coordinates[0], Number(e.target.value)],
                  },
                })
              }
              fullWidth
              required
            />
            <TextField
              label="Longitude"
              type="number"
              value={poiForm.location.coordinates[0]}
              onChange={(e) =>
                setPoiForm({
                  ...poiForm,
                  location: {
                    ...poiForm.location,
                    coordinates: [Number(e.target.value), poiForm.location.coordinates[1]],
                  },
                })
              }
              fullWidth
              required
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={poiForm.is_active}
                  onChange={(e) => setPoiForm({ ...poiForm, is_active: e.target.checked })}
                />
              }
              label="Active"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPoiDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handlePOISubmit}
            variant="contained"
            disabled={!poiForm.name || !poiForm.category || loading}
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
