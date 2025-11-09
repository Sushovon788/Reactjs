import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Typography,
  Box,
  Paper,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Switch,
  FormControlLabel,
  Chip,
  Avatar,
  AvatarGroup,
  Menu,
  MenuItem,
  Tabs,
  Tab,
  Tooltip,
  LinearProgress,
  Alert,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Fab,
  Badge,
  Skeleton,
  InputAdornment,
  Select,
  FormControl,
  InputLabel
} from '@mui/material';
import {
  PlaylistPlay,
  Add,
  Edit,
  Delete,
  Share,
  Lock,
  Public,
  PlayArrow,
  MoreVert,
  Favorite,
  FavoriteBorder,
  Download,
  ContentCopy,
  Group,
  Person,
  Schedule,
  VideoLibrary,
  Sort,
  FilterList,
  Search,
  CreateNewFolder,
  Shuffle,
  Repeat,
  QueueMusic,
  CloudUpload,
  Link as LinkIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Dashboard.css';

const Playlists = () => {
  const navigate = useNavigate();
  const [playlists, setPlaylists] = useState([]);
  const [filteredPlaylists, setFilteredPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState(0);
  const [createDialog, setCreateDialog] = useState(false);
  const [editDialog, setEditDialog] = useState(false);
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [viewMode, setViewMode] = useState('grid');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isPublic: true,
    thumbnail: '',
    tags: [],
  });

  useEffect(() => { 
    setTimeout(()=>{ 
      fetchPlaylists();
    },2000)
  }, []);

  useEffect(() => {
    filterPlaylists();
  }, [playlists, selectedTab, searchQuery, sortBy]);

  const fetchPlaylists = async () => {
    try {
      setLoading(true);
      
      // Check for token
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please login to view playlists');
        return;
      }
  
      // Include token in request
      const response = await axios.get('/api/playlists/user', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
  
      // Validate response
      if (!response.data || !response.data.data) {
        throw new Error('Invalid response structure');
      }
  
      // Ensure data is an array
      const playlistData = Array.isArray(response.data.data) 
        ? response.data.data 
        : [];
  
      // Mock enriched data
      const enrichedPlaylists = playlistData.map(playlist => ({
        ...playlist,
        videoCount: playlist.videos?.length || Math.floor(Math.random() * 50),
        duration: Math.floor(Math.random() * 300) + 60,
        lastUpdated: new Date(Date.now() - Math.random() * 10000000000),
        likes: Math.floor(Math.random() * 1000),
        isLiked: Math.random() > 0.5,
        collaborators: Array(Math.floor(Math.random() * 3)).fill(null).map(() => ({
          name: `User ${Math.floor(Math.random() * 100)}`,
          avatar: null
        }))
      }));
  
      setPlaylists(enrichedPlaylists);
      
    } catch (error) {
      // Better error handling
      if (error.response?.status === 401) {
        toast.error('Session expired. Please login again.');
        // Optionally redirect to login
      } else if (error.response?.status === 403) {
        toast.error('You do not have permission to view these playlists');
      } else {
        // toast.error(error.message || 'Failed to load playlists');
      }
      console.error('Playlist fetch error:', error);
      
    } finally {
      setLoading(false);
    }
  };

  const filterPlaylists = () => {
    let filtered = [...playlists];

    // Apply search
    if (searchQuery) {
      filtered = filtered.filter(playlist =>
        playlist.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        playlist.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply tab filter
    switch (selectedTab) {
      case 1: // My Playlists
        filtered = filtered.filter(p => p.owner === 'currentUser');
        break;
      case 2: // Shared
        filtered = filtered.filter(p => p.collaborators?.length > 0);
        break;
      case 3: // Liked
        filtered = filtered.filter(p => p.isLiked);
        break;
    }

    // Apply sorting
    switch (sortBy) {
      case 'recent':
        filtered.sort((a, b) => b.lastUpdated - a.lastUpdated);
        break;
      case 'alphabetical':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'videos':
        filtered.sort((a, b) => b.videoCount - a.videoCount);
        break;
      case 'duration':
        filtered.sort((a, b) => b.duration - a.duration);
        break;
    }

    setFilteredPlaylists(filtered);
  };

  const handleCreatePlaylist = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        '/api/playlists',
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setPlaylists([response.data.data, ...playlists]);
      setCreateDialog(false);
      resetForm();
      toast.success('Playlist created successfully');
    } catch (error) {
      console.log('hi', formData);
      toast.error('Failed to create playlist');
    }
  };

  const handleUpdatePlaylist = async () => {
    try { 
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `/api/playlists/${selectedPlaylist._id}`,
        formData,{
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setPlaylists(playlists.map(p =>
        p._id === selectedPlaylist._id ? response.data.data : p
      ));
      setEditDialog(false);
      resetForm();
      toast.success('Playlist updated successfully');
    } catch (error) {
      toast.error('Failed to update playlist');
    }
  };

  const handleDeletePlaylist = async (playlistId) => { 
    const token = localStorage.getItem('token');
    if (window.confirm('Are you sure you want to delete this playlist?')) {
      try {
        await axios.delete(`/api/playlists/${playlistId}`,{
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setPlaylists(playlists.filter(p => p._id !== playlistId));
        toast.success('Playlist deleted successfully');
      } catch (error) {
        toast.error('Failed to delete playlist');
      }
    }
  };

  const handleDuplicatePlaylist = async (playlist) => {
    try {
      const newPlaylist = {
        ...playlist,
        name: `${playlist.name} (Copy)`,
        _id:playlist.id
      }; 
      const token = localStorage.getItem('token');
      const response = await axios.post('/api/playlists', newPlaylist,{
        headers: {
          Authorization: `Bearer ${token}`,
        }
    });
      setPlaylists([response.data.data, ...playlists]);
      toast.success('Playlist duplicated successfully');
    } catch (error) {
      toast.error('Failed to duplicate playlist');
    }
  };

  const handleSharePlaylist = (playlist) => {  
    const token = localStorage.getItem('token');
    const shareUrl = `${window.location.origin}/playlist/${playlist._id}`;
    navigator.clipboard.writeText(shareUrl);
    toast.success('Playlist link copied to clipboard!');
  };

  const toggleLikePlaylist = async (playlist) => { 
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`/api/playlists/${playlist._id}/like`,{
        headers: {
          Authorization: `Bearer ${token}`,
        }
      });
      setPlaylists(playlists.map(p =>
        p._id === playlist._id
          ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 }
          : p
      ));
    } catch (error) {
      toast.error('Failed to update like status');
    }
  };

  const handleMenuOpen = (event, playlist) => {
    setAnchorEl(event.currentTarget);
    setSelectedPlaylist(playlist);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      isPublic: true,
      thumbnail: '',
      tags: []
    });
    setSelectedPlaylist(null);
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const renderPlaylistCard = (playlist) => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="playlist-card">
        <Box className="playlist-thumbnail">
          {playlist.thumbnail ? (
            <CardMedia
              component="img"
              height="140"
              image={playlist.thumbnail}
              alt={playlist.name}
            />
          ) : (
            <Box className="placeholder-thumbnail">
              <PlaylistPlay fontSize="large" />
            </Box>
          )}

          <Box className="playlist-overlay">
            <IconButton
              className="play-btn"
              onClick={() => navigate(`/playlist/${playlist._id}/play`)}
            >
              <PlayArrow />
            </IconButton>
          </Box>

          <Chip
            icon={playlist.isPublic ? <Public /> : <Lock />}
            label={playlist.isPublic ? 'Public' : 'Private'}
            size="small"
            className="privacy-chip"
          />
        </Box>

        <CardContent>
          <Typography variant="h6" className="playlist-name">
            {playlist.name}
          </Typography>

          <Typography variant="body2" color="textSecondary" className="playlist-description">
            {playlist.description || 'No description'}
          </Typography>

          <Box className="playlist-stats">
            <Chip
              icon={<VideoLibrary />}
              label={`${playlist.videoCount} videos`}
              size="small"
              variant="outlined"
            />
            <Chip
              icon={<Schedule />}
              label={formatDuration(playlist.duration)}
              size="small"
              variant="outlined"
            />
          </Box>

          {playlist.collaborators?.length > 0 && (
            <Box className="collaborators">
              <AvatarGroup max={3}>
                {playlist.collaborators.map((collaborator, index) => (
                  <Avatar
                    key={index}
                    alt={collaborator.name}
                    src={collaborator.avatar}
                    sx={{ width: 24, height: 24 }}
                  >
                    {collaborator.name?.charAt(0)}
                  </Avatar>
                ))}
              </AvatarGroup>
            </Box>
          )}

          <Box className="playlist-footer">
            <Typography variant="caption" color="textSecondary">
              Updated {new Date(playlist.lastUpdated).toLocaleDateString()}
            </Typography>
            <Box className="playlist-actions">
              <IconButton
                size="small"
                onClick={() => toggleLikePlaylist(playlist)}
              >
                {playlist.isLiked ? (
                  <Favorite color="error" fontSize="small" />
                ) : (
                  <FavoriteBorder fontSize="small" />
                )}
              </IconButton>
              <Typography variant="caption">{playlist.likes}</Typography>
            </Box>
          </Box>
        </CardContent>

        <CardActions className="card-actions">
          <Button
            size="small"
            startIcon={<PlayArrow />}
            onClick={() => navigate(`/playlist/${playlist._id}`)}
          >
            View
          </Button>
          <IconButton
            size="small"
            onClick={(e) => handleMenuOpen(e, playlist)}
          >
            <MoreVert />
          </IconButton>
        </CardActions>
      </Card>
    </motion.div>
  );

  return (
    <Container maxWidth="xl" className="playlists-container">
      {/* Header */}
      <Box className="page-header">
        <Typography variant="h4" className="page-title">
          My Playlists
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Organize your learning with custom playlists
        </Typography>
      </Box>

      {/* Quick Stats */}
      <Grid container spacing={3} className="quick-stats">
        <Grid item xs={12} sm={6} md={3}>
          <Paper className="stat-card">
            <PlaylistPlay className="stat-icon" />
            <Box>
              <Typography variant="h5">{playlists.length}</Typography>
              <Typography variant="body2">Total Playlists</Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper className="stat-card">
            <VideoLibrary className="stat-icon" />
            <Box>
              <Typography variant="h5">
                {playlists.reduce((acc, p) => acc + p.videoCount, 0)}
              </Typography>
              <Typography variant="body2">Total Videos</Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper className="stat-card">
            <Schedule className="stat-icon" />
            <Box>
              <Typography variant="h5">
                {formatDuration(playlists.reduce((acc, p) => acc + p.duration, 0))}
              </Typography>
              <Typography variant="body2">Total Duration</Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper className="stat-card">
            <Group className="stat-icon" />
            <Box>
              <Typography variant="h5">
                {playlists.filter(p => p.collaborators?.length > 0).length}
              </Typography>
              <Typography variant="body2">Shared Playlists</Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Tabs and Filters */}
      <Paper className="filters-section">
        <Tabs
          value={selectedTab}
          onChange={(e, value) => setSelectedTab(value)}
          className="playlist-tabs"
        >
          <Tab label="All Playlists" />
          <Tab label="My Playlists" />
          <Tab label="Shared with Me" />
          <Tab label="Liked" />
        </Tabs>

        <Box className="filter-controls">
          <TextField
            placeholder="Search playlists..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
            className="search-field"
          />

          <FormControl className="sort-select">
            <InputLabel>Sort By</InputLabel>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              label="Sort By"
            >
              <MenuItem value="recent">Recently Updated</MenuItem>
              <MenuItem value="alphabetical">Alphabetical</MenuItem>
              <MenuItem value="videos">Most Videos</MenuItem>
              <MenuItem value="duration">Longest Duration</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Paper>

      {/* Playlists Grid */}
      {loading ? (
        <Grid container spacing={3}>
          {[...Array(6)].map((_, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Skeleton variant="rectangular" height={300} />
            </Grid>
          ))}
        </Grid>
      ) : filteredPlaylists.length === 0 ? (
        <Box className="empty-state">
          <QueueMusic fontSize="large" color="disabled" />
          <Typography variant="h6" color="textSecondary">
            No playlists found
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Create your first playlist to get started
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setCreateDialog(true)}
            sx={{ mt: 2 }}
          >
            Create Playlist
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          <AnimatePresence>
            {filteredPlaylists.map((playlist) => (
              <Grid item xs={12} sm={6} md={4} key={playlist._id}>
                {renderPlaylistCard(playlist)}
              </Grid>
            ))}
          </AnimatePresence>
        </Grid>
      )}

      {/* FAB */}
      <Fab
        color="primary"
        className="fab-button"
        onClick={() => setCreateDialog(true)}
      >
        <Add />
      </Fab>

      {/* Create/Edit Dialog */}
      <Dialog
        open={createDialog || editDialog}
        onClose={() => {
          setCreateDialog(false);
          setEditDialog(false);
          resetForm();
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {createDialog ? 'Create New Playlist' : 'Edit Playlist'}
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Playlist Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            margin="normal"
            multiline
            rows={3}
          />
          <FormControlLabel
            control={
              <Switch
                checked={formData.isPublic}
                onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
              />
            }
            label="Public Playlist"
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setCreateDialog(false);
            setEditDialog(false);
            resetForm();
          }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={createDialog ? handleCreatePlaylist : handleUpdatePlaylist}
          >
            {createDialog ? 'Create' : 'Update'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => {
          setFormData({
            name: selectedPlaylist.name,
            description: selectedPlaylist.description,
            isPublic: selectedPlaylist.isPublic
          });
          setEditDialog(true);
          handleMenuClose();
        }}>
          <Edit fontSize="small" sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <MenuItem onClick={() => {
          handleSharePlaylist(selectedPlaylist);
          handleMenuClose();
        }}>
          <Share fontSize="small" sx={{ mr: 1 }} /> Share
        </MenuItem>
        <MenuItem onClick={() => {
          handleDuplicatePlaylist(selectedPlaylist);
          handleMenuClose();
        }}>
          <ContentCopy fontSize="small" sx={{ mr: 1 }} /> Duplicate
        </MenuItem>
        <MenuItem onClick={() => {
          handleDeletePlaylist(selectedPlaylist._id);
          handleMenuClose();
        }}>
          <Delete fontSize="small" sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>
    </Container>
  );
};

export default Playlists;