import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Typography,
  TextField,
  Button,
  IconButton,
  Tooltip,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Avatar,
  Switch,
  FormControlLabel,
  InputAdornment,
  Tabs,
  Tab,
  LinearProgress
} from '@mui/material';
import {
  Search,
  Edit,
  Delete,
  Visibility,
  CheckCircle,
  VideoCall,
  PlayCircle,
  ThumbUp,
  Clear,
  Publish,
  Unpublished
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import ReactPlayer from 'react-player';
import api from '../../services/api';
import toast from 'react-hot-toast';

const VideoManagement = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalVideos, setTotalVideos] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    status: '',
    isPremium: '',
    difficulty: ''
  });
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogType, setDialogType] = useState('');
  const [categories, setCategories] = useState([]);
  const [statistics, setStatistics] = useState({
    total: 0,
    published: 0,
    unpublished: 0,
    premium: 0
  });

  useEffect(() => {
    fetchVideos();
    fetchCategories();
    fetchStatistics();
  }, [page, rowsPerPage, filters]);

  const fetchVideos = async () => {
    try {
      setLoading(true);
      const params = {
        page: page + 1,
        limit: rowsPerPage,
        search: searchQuery,
        ...filters
      };

      const response = await api.get('/admin/videos', { params });
      setVideos(response.data.data);
      setTotalVideos(response.data.total);
    } catch (error) {
      toast.error('Failed to fetch videos');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data.data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await api.get('/admin/videos/statistics');
      setStatistics(response.data.data);
    } catch (error) {
      console.error('Failed to fetch statistics:', error);
    }
  };

  const handleTogglePublish = async (videoId, isPublished) => {
    try {
      await api.patch(`/admin/videos/${videoId}/publish`, { 
        isPublished: !isPublished 
      });
      toast.success(`Video ${!isPublished ? 'published' : 'unpublished'} successfully`);
      fetchVideos();
    } catch (error) {
      toast.error('Failed to update video status');
    }
  };

  const handleDeleteVideo = async (videoId) => {
    if (window.confirm('Are you sure you want to delete this video?')) {
      try {
        await api.delete(`/admin/videos/${videoId}`);
        toast.success('Video deleted successfully');
        fetchVideos();
      } catch (error) {
        toast.error('Failed to delete video');
      }
    }
  };

  const handleEditVideo = (video) => {
    setSelectedVideo(video);
    setDialogType('edit');
    setOpenDialog(true);
  };

  const handleViewVideo = (video) => {
    setSelectedVideo(video);
    setDialogType('view');
    setOpenDialog(true);
  };

  // Video Preview Dialog
  const VideoPreviewDialog = () => (
    <Dialog
      open={openDialog}
      onClose={() => setOpenDialog(false)}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>
        {selectedVideo?.title}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ mb: 2 }}>
          <ReactPlayer
            url={selectedVideo?.videoUrl}
            width="100%"
            height="400px"
            controls
          />
        </Box>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <Typography variant="body2" color="textSecondary">
              Description
            </Typography>
            <Typography variant="body1">
              {selectedVideo?.description}
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2" color="textSecondary">
              Category
            </Typography>
            <Chip label={selectedVideo?.category?.name} size="small" />
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2" color="textSecondary">
              Difficulty
            </Typography>
            <Chip label={selectedVideo?.difficulty} size="small" />
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2" color="textSecondary">
              Views
            </Typography>
            <Typography variant="body1">
              {selectedVideo?.views}
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2" color="textSecondary">
              Likes
            </Typography>
            <Typography variant="body1">
              {selectedVideo?.likes?.length || 0}
            </Typography>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpenDialog(false)}>Close</Button>
      </DialogActions>
    </Dialog>
  );

  // Edit Video Dialog
  const EditVideoDialog = () => {
    const [formData, setFormData] = useState({
      title: selectedVideo?.title || '',
      description: selectedVideo?.description || '',
      category: selectedVideo?.category?._id || '',
      difficulty: selectedVideo?.difficulty || 'beginner',
      isPremium: selectedVideo?.isPremium || false,
      tags: selectedVideo?.tags?.join(', ') || ''
    });

    const handleSave = async () => {
      try {
        await api.put(`/admin/videos/${selectedVideo._id}`, {
          ...formData,
          tags: formData.tags.split(',').map(tag => tag.trim())
        });
        toast.success('Video updated successfully');
        setOpenDialog(false);
        fetchVideos();
      } catch (error) {
        toast.error('Failed to update video');
      }
    };

    return (
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit Video</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={formData.category}
                  label="Category"
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  {categories.map(cat => (
                    <MenuItem key={cat._id} value={cat._id}>
                      {cat.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Difficulty</InputLabel>
                <Select
                  value={formData.difficulty}
                  label="Difficulty"
                  onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                >
                  <MenuItem value="beginner">Beginner</MenuItem>
                  <MenuItem value="intermediate">Intermediate</MenuItem>
                  <MenuItem value="advanced">Advanced</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Tags (comma separated)"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isPremium}
                    onChange={(e) => setFormData({ ...formData, isPremium: e.target.checked })}
                  />
                }
                label="Premium Content"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">Save Changes</Button>
        </DialogActions>
      </Dialog>
    );
  };

  // Table View
  const TableView = () => (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Video</TableCell>
            <TableCell>Category</TableCell>
            <TableCell>Uploader</TableCell>
            <TableCell align="center">Views</TableCell>
            <TableCell align="center">Likes</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Upload Date</TableCell>
            <TableCell align="center">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {loading ? (
            [...Array(5)].map((_, index) => (
              <TableRow key={index}>
                <TableCell colSpan={8}>
                  <LinearProgress />
                </TableCell>
              </TableRow>
            ))
          ) : videos.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} align="center">
                <Typography variant="body2" color="textSecondary">
                  No videos found
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            videos.map((video) => (
              <TableRow key={video._id} hover>
                <TableCell>
                  <Box display="flex" alignItems="center">
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      style={{
                        width: 80,
                        height: 45,
                        objectFit: 'cover',
                        borderRadius: 4,
                        marginRight: 12
                      }}
                    />
                    <Box>
                      <Typography variant="body2" fontWeight="bold">
                        {video.title}
                      </Typography>
                      {video.isPremium && (
                        <Chip label="Premium" size="small" color="primary" />
                      )}
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip label={video.category?.name} size="small" />
                </TableCell>
                <TableCell>
                  <Box display="flex" alignItems="center">
                    <Avatar sx={{ width: 24, height: 24, mr: 1 }}>
                      {video.uploadedBy?.name?.charAt(0)}
                    </Avatar>
                    {video.uploadedBy?.name}
                  </Box>
                </TableCell>
                <TableCell align="center">{video.views}</TableCell>
                <TableCell align="center">{video.likes?.length || 0}</TableCell>
                <TableCell>
                  <Chip
                    label={video.isPublished ? 'Published' : 'Unpublished'}
                    size="small"
                    color={video.isPublished ? 'success' : 'default'}
                  />
                </TableCell>
                <TableCell>
                  {new Date(video.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell align="center">
                  <Tooltip title="View">
                    <IconButton
                      size="small"
                      onClick={() => handleViewVideo(video)}
                    >
                      <Visibility />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Edit">
                    <IconButton
                      size="small"
                      onClick={() => handleEditVideo(video)}
                    >
                      <Edit />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title={video.isPublished ? 'Unpublish' : 'Publish'}>
                    <IconButton
                      size="small"
                      onClick={() => handleTogglePublish(video._id, video.isPublished)}
                    >
                      {video.isPublished ? <Unpublished /> : <Publish />}
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton
                      size="small"
                      onClick={() => handleDeleteVideo(video._id)}
                    >
                      <Delete />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );

  // Grid View
  const GridView = () => (
    <Grid container spacing={3}>
      {videos.map((video) => (
        <Grid item xs={12} sm={6} md={4} lg={3} key={video._id}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="video-card">
              <CardMedia
                component="img"
                height="140"
                image={video.thumbnailUrl}
                alt={video.title}
              />
              <CardContent>
                <Typography variant="h6" noWrap>
                  {video.title}
                </Typography>
                <Typography variant="body2" color="textSecondary" noWrap>
                  {video.uploadedBy?.name}
                </Typography>
                <Box display="flex" alignItems="center" mt={1}>
                  <Chip
                    label={video.category?.name}
                    size="small"
                    sx={{ mr: 1 }}
                  />
                  {video.isPremium && (
                    <Chip label="Premium" size="small" color="primary" />
                  )}
                </Box>
                <Box display="flex" justifyContent="space-between" mt={2}>
                  <Typography variant="caption">
                    <PlayCircle fontSize="small" /> {video.views} views
                  </Typography>
                  <Typography variant="caption">
                    <ThumbUp fontSize="small" /> {video.likes?.length || 0}
                  </Typography>
                </Box>
              </CardContent>
              <CardActions>
                <IconButton size="small" onClick={() => handleViewVideo(video)}>
                  <Visibility />
                </IconButton>
                <IconButton size="small" onClick={() => handleEditVideo(video)}>
                  <Edit />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={() => handleTogglePublish(video._id, video.isPublished)}
                >
                  {video.isPublished ? <Unpublished /> : <Publish />}
                </IconButton>
                <IconButton
                  size="small"
                  onClick={() => handleDeleteVideo(video._id)}
                >
                  <Delete />
                </IconButton>
              </CardActions>
            </Card>
          </motion.div>
        </Grid>
      ))}
    </Grid>
  );

  return (
    <Box className="video-management">
      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card className="stat-card videos-total">
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Total Videos
                  </Typography>
                  <Typography variant="h4">
                    {statistics.total}
                  </Typography>
                </Box>
                <Avatar className="stat-icon">
                  <VideoCall />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="stat-card videos-published">
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Published
                  </Typography>
                  <Typography variant="h4">
                    {statistics.published}
                  </Typography>
                </Box>
                <Avatar className="stat-icon">
                  <Publish />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="stat-card videos-unpublished">
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Unpublished
                  </Typography>
                  <Typography variant="h4">
                    {statistics.unpublished}
                  </Typography>
                </Box>
                <Avatar className="stat-icon">
                  <Unpublished />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="stat-card videos-premium">
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Premium
                  </Typography>
                  <Typography variant="h4">
                    {statistics.premium}
                  </Typography>
                </Box>
                <Avatar className="stat-icon">
                  <CheckCircle />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Content */}
      <Paper className="table-paper">
        {/* Toolbar */}
        <Box className="table-toolbar" sx={{ p: 2 }}>
          <Typography variant="h6" sx={{ flex: 1 }}>
            Video Management
          </Typography>

          {/* Search */}
          <TextField
            size="small"
            placeholder="Search videos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyUp={(e) => e.key === 'Enter' && fetchVideos()}
            inputMode={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
              endAdornment: searchQuery && (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setSearchQuery('')}>
                    <Clear />
                  </IconButton>
                </InputAdornment>
              )
            }}
            sx={{ mr: 2, width: 300 }}
          />

          {/* View Mode Toggle */}
          <Tabs
            value={viewMode}
            onChange={(e, value) => setViewMode(value)}
            sx={{ mr: 2 }}
          >
            <Tab value="table" label="Table" />
            <Tab value="grid" label="Grid" />
          </Tabs>
        </Box>

        {/* Filters */}
        <Box sx={{ px: 2, pb: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Category</InputLabel>
                <Select
                  value={filters.category}
                  label="Category"
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                >
                  <MenuItem value="">All</MenuItem>
                  {categories.map(cat => (
                    <MenuItem key={cat._id} value={cat._id}>
                      {cat.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={filters.status}
                  label="Status"
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="published">Published</MenuItem>
                  <MenuItem value="unpublished">Unpublished</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Type</InputLabel>
                <Select
                  value={filters.isPremium}
                  label="Type"
                  onChange={(e) => setFilters({ ...filters, isPremium: e.target.value })}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="free">Free</MenuItem>
                  <MenuItem value="premium">Premium</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Difficulty</InputLabel>
                <Select
                  value={filters.difficulty}
                  label="Difficulty"
                  onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="beginner">Beginner</MenuItem>
                  <MenuItem value="intermediate">Intermediate</MenuItem>
                  <MenuItem value="advanced">Advanced</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>

        {/* Content */}
        {viewMode === 'table' ? <TableView /> : <GridView />}

        {/* Pagination */}
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={totalVideos}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </Paper>

      {/* Dialogs */}
      {dialogType === 'view' && <VideoPreviewDialog />}
      {dialogType === 'edit' && <EditVideoDialog />}
    </Box>
  );
};

export default VideoManagement;