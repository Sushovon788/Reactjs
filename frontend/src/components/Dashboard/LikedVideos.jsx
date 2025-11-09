import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Box,
  IconButton,
  Button,
  Chip,
  Menu,
  MenuItem,
  TextField,
  InputAdornment,
  Avatar,
  Tooltip,
  Skeleton,
  Alert,
  Paper,
  FormControl,
  Select,
  InputLabel,
  Checkbox,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import {
  PlaylistPlay,
  Favorite,
  PlayArrow,
  WatchLater,
  Share,
  Download,
  Delete,
  MoreVert,
  Search,
  FilterList,
  Sort,
  ViewModule,
  ViewList,
  PlaylistAdd,
  Clear,
  Schedule,
  Visibility,
  ThumbUp,
  Comment,
  CalendarToday,
  VideoLibrary,
  RemoveCircle,
  CheckBox,
  CheckBoxOutlineBlank
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Dashboard.css';

const LikedVideos = () => {
  const navigate = useNavigate();
  const [videos, setVideos] = useState([]);
  const [filteredVideos, setFilteredVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [filterCategory, setFilterCategory] = useState('all');
  const [selectedVideos, setSelectedVideos] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [playlistDialog, setPlaylistDialog] = useState(false);
  const [playlists, setPlaylists] = useState([]);
  const [categories, setCategories] = useState([]);
  const [statistics, setStatistics] = useState({
    totalVideos: 0,
    totalDuration: 0,
    totalViews: 0
  });

  useEffect(() => {
    fetchLikedVideos();
    fetchPlaylists();
    fetchCategories();
  }, []);

  useEffect(() => {
    filterAndSortVideos();
  }, [videos, searchQuery, sortBy, filterCategory]);

  const fetchLikedVideos = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/user/liked-videos');
      
      // Mock enriched data
      const enrichedVideos = response.data.data.map(video => ({
        ...video,
        duration: Math.floor(Math.random() * 3600) + 300,
        views: Math.floor(Math.random() * 100000),
        likes: Math.floor(Math.random() * 5000),
        comments: Math.floor(Math.random() * 500),
        likedAt: new Date(Date.now() - Math.random() * 10000000000),
        channel: {
          name: `Channel ${Math.floor(Math.random() * 100)}`,
          avatar: null,
          subscribers: Math.floor(Math.random() * 100000)
        }
      }));
      
      setVideos(enrichedVideos);
      
      // Calculate statistics
      setStatistics({
        totalVideos: enrichedVideos.length,
        totalDuration: enrichedVideos.reduce((acc, v) => acc + v.duration, 0),
        totalViews: enrichedVideos.reduce((acc, v) => acc + v.views, 0)
      });
    } catch (error) {
      toast.error('Failed to load liked videos');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPlaylists = async () => {
    try {
      const response = await axios.get('/api/playlists/user');
      setPlaylists(response.data.data);
    } catch (error) {
      console.error('Failed to fetch playlists:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/categories');
      setCategories(response.data.data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const filterAndSortVideos = () => {
    let filtered = [...videos];
    
    // Apply search
    if (searchQuery) {
      filtered = filtered.filter(video =>
        video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        video.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        video.channel?.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply category filter
    if (filterCategory !== 'all') {
      filtered = filtered.filter(video => video.category === filterCategory);
    }
    
    // Apply sorting
    switch (sortBy) {
      case 'recent':
        filtered.sort((a, b) => b.likedAt - a.likedAt);
        break;
      case 'oldest':
        filtered.sort((a, b) => a.likedAt - b.likedAt);
        break;
      case 'popular':
        filtered.sort((a, b) => b.views - a.views);
        break;
      case 'duration':
        filtered.sort((a, b) => b.duration - a.duration);
        break;
      case 'alphabetical':
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }
    
    setFilteredVideos(filtered);
  };

  const handleRemoveLike = async (videoId) => {
    try {
      await axios.delete(`/api/videos/${videoId}/like`);
      setVideos(videos.filter(v => v._id !== videoId));
      toast.success('Removed from liked videos');
    } catch (error) {
      toast.error('Failed to remove like');
    }
  };

  const handleBulkRemove = async () => {
    if (selectedVideos.length === 0) {
      toast.error('No videos selected');
      return;
    }
    
    if (window.confirm(`Remove ${selectedVideos.length} videos from liked?`)) {
      try {
        await Promise.all(
          selectedVideos.map(videoId => 
            axios.delete(`/api/videos/${videoId}/like`)
          )
        );
        setVideos(videos.filter(v => !selectedVideos.includes(v._id)));
        setSelectedVideos([]);
        toast.success('Videos removed from liked');
      } catch (error) {
        toast.error('Failed to remove videos');
      }
    }
  };

  const handleAddToPlaylist = async (playlistId) => {
    try {
      const videoIds = selectedVideos.length > 0 
        ? selectedVideos 
        : [selectedVideo._id];
      
      await axios.post(`/api/playlists/${playlistId}/videos`, { videoIds });
      toast.success('Added to playlist');
      setPlaylistDialog(false);
      setSelectedVideos([]);
    } catch (error) {
      toast.error('Failed to add to playlist');
    }
  };

  const handleSelectVideo = (videoId) => {
    setSelectedVideos(prev =>
      prev.includes(videoId)
        ? prev.filter(id => id !== videoId)
        : [...prev, videoId]
    );
  };

  const handleSelectAll = () => {
    if (selectedVideos.length === filteredVideos.length) {
      setSelectedVideos([]);
    } else {
      setSelectedVideos(filteredVideos.map(v => v._id));
    }
  };

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const formatNumber = (num) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const renderVideoCard = (video) => {
    const isSelected = selectedVideos.includes(video._id);
    
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        whileHover={{ y: -5 }}
        transition={{ duration: 0.3 }}
      >
        <Card className={`video-card ${isSelected ? 'selected' : ''}`}>
          <Box className="video-thumbnail-container">
            <CardMedia
              component="img"
              height="180"
              image={video.thumbnail || '/placeholder-video.jpg'}
              alt={video.title}
              className="video-thumbnail"
              onClick={() => navigate(`/video/${video._id}`)}
            />
            <Box className="video-duration">
              {formatDuration(video.duration)}
            </Box>
            <Box className="video-overlay">
              <IconButton
                className="play-button"
                onClick={() => navigate(`/video/${video._id}`)}
              >
                <PlayArrow />
              </IconButton>
            </Box>
            <Checkbox
              className="select-checkbox"
              checked={isSelected}
              onChange={() => handleSelectVideo(video._id)}
              icon={<CheckBoxOutlineBlank />}
              checkedIcon={<CheckBox />}
            />
          </Box>
          
          <CardContent>
            <Typography variant="h6" className="video-title" noWrap>
              {video.title}
            </Typography>
            
            <Box className="channel-info">
              <Avatar
                src={video.channel?.avatar}
                sx={{ width: 24, height: 24 }}
              >
                {video.channel?.name?.charAt(0)}
              </Avatar>
              <Typography variant="body2" color="textSecondary">
                {video.channel?.name}
              </Typography>
            </Box>
            
            <Box className="video-stats">
              <Chip
                icon={<Visibility />}
                label={`${formatNumber(video.views)} views`}
                size="small"
                variant="outlined"
              />
              <Chip
                icon={<ThumbUp />}
                label={formatNumber(video.likes)}
                size="small"
                variant="outlined"
              />
              <Chip
                icon={<Comment />}
                label={formatNumber(video.comments)}
                size="small"
                variant="outlined"
              />
            </Box>
            
            <Typography variant="caption" color="textSecondary" className="liked-date">
              Liked {new Date(video.likedAt).toLocaleDateString()}
            </Typography>
          </CardContent>
          
          <CardActions className="video-actions">
            <IconButton
              size="small"
              onClick={() => handleRemoveLike(video._id)}
            >
              <RemoveCircle />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => {
                setSelectedVideo(video);
                setPlaylistDialog(true);
              }}
            >
              <PlaylistAdd />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => navigate(`/video/${video._id}?t=0&list=liked`)}
            >
              <WatchLater />
            </IconButton>
            <IconButton
              size="small"
              onClick={(e) => {
                setAnchorEl(e.currentTarget);
                setSelectedVideo(video);
              }}
            >
              <MoreVert />
            </IconButton>
          </CardActions>
        </Card>
      </motion.div>
    );
  };

  return (
    <Container maxWidth="xl" className="liked-videos-container">
      {/* Header */}
      <Box className="page-header">
        <Box className="header-content">
          <Favorite className="header-icon" color="error" />
          <Box>
            <Typography variant="h4" className="page-title">
              Liked Videos
            </Typography>
            <Typography variant="body1" color="textSecondary">
              {statistics.totalVideos} videos • Total duration: {formatDuration(statistics.totalDuration)}
            </Typography>
          </Box>
        </Box>
        
        <Box className="header-actions">
          <Button
            variant="contained"
            startIcon={<PlayArrow />}
            onClick={() => navigate(`/playlist/liked/play`)}
            disabled={filteredVideos.length === 0}
          >
            Play All
          </Button>
          <Button
            variant="outlined"
            startIcon={<Share />}
            onClick={() => {
              navigator.clipboard.writeText(`${window.location.origin}/user/liked`);
              toast.success('Link copied!');
            }}
          >
            Share
          </Button>
        </Box>
      </Box>

      {/* Statistics */}
      <Grid container spacing={2} className="stats-cards">
        <Grid item xs={12} sm={4}>
          <Paper className="stat-card">
            <VideoLibrary className="stat-icon" />
            <Box>
              <Typography variant="h5">{statistics.totalVideos}</Typography>
              <Typography variant="body2">Total Videos</Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Paper className="stat-card">
            <Schedule className="stat-icon" />
            <Box>
              <Typography variant="h5">{formatDuration(statistics.totalDuration)}</Typography>
              <Typography variant="body2">Total Duration</Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Paper className="stat-card">
            <Visibility className="stat-icon" />
            <Box>
              <Typography variant="h5">{formatNumber(statistics.totalViews)}</Typography>
              <Typography variant="body2">Total Views</Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper className="filters-section">
        <Box className="filter-controls">
          <TextField
            placeholder="Search liked videos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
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
              ),
            }}
            className="search-field"
          />
          
          <FormControl className="filter-select">
            <InputLabel>Category</InputLabel>
            <Select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              label="Category"
            >
              <MenuItem value="all">All Categories</MenuItem>
              {categories.map(cat => (
                <MenuItem key={cat._id} value={cat._id}>
                  {cat.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <FormControl className="sort-select">
            <InputLabel>Sort By</InputLabel>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              label="Sort By"
            >
              <MenuItem value="recent">Recently Liked</MenuItem>
              <MenuItem value="oldest">Oldest First</MenuItem>
              <MenuItem value="popular">Most Popular</MenuItem>
              <MenuItem value="duration">Duration</MenuItem>
              <MenuItem value="alphabetical">Alphabetical</MenuItem>
            </Select>
          </FormControl>
          
          <Box className="view-toggles">
            <IconButton
              onClick={() => setViewMode('grid')}
              color={viewMode === 'grid' ? 'primary' : 'default'}
            >
              <ViewModule />
            </IconButton>
            <IconButton
              onClick={() => setViewMode('list')}
              color={viewMode === 'list' ? 'primary' : 'default'}
            >
              <ViewList />
            </IconButton>
          </Box>
        </Box>
        
        {selectedVideos.length > 0 && (
          <Box className="bulk-actions">
            <FormControlLabel
              control={
                <Checkbox
                  checked={selectedVideos.length === filteredVideos.length}
                  indeterminate={selectedVideos.length > 0 && selectedVideos.length < filteredVideos.length}
                  onChange={handleSelectAll}
                />
              }
              label={`${selectedVideos.length} selected`}
            />
            <Button
              startIcon={<PlaylistAdd />}
              onClick={() => setPlaylistDialog(true)}
            >
              Add to Playlist
            </Button>
            <Button
              startIcon={<Delete />}
              onClick={handleBulkRemove}
              color="error"
            >
              Remove
            </Button>
          </Box>
        )}
      </Paper>

      {/* Videos Grid */}
      {loading ? (
        <Grid container spacing={3}>
          {[...Array(6)].map((_, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Skeleton variant="rectangular" height={300} />
            </Grid>
          ))}
        </Grid>
      ) : filteredVideos.length === 0 ? (
        <Box className="empty-state">
          <Favorite fontSize="large" color="disabled" />
          <Typography variant="h6" color="textSecondary">
            No liked videos yet
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Videos you like will appear here
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/explore')}
            sx={{ mt: 2 }}
          >
            Explore Videos
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          <AnimatePresence>
            {filteredVideos.map((video) => (
              <Grid 
                item 
                xs={12} 
                sm={viewMode === 'list' ? 12 : 6} 
                md={viewMode === 'list' ? 12 : 4} 
                key={video._id}
              >
                {renderVideoCard(video)}
              </Grid>
            ))}
          </AnimatePresence>
        </Grid>
      )}

      {/* Add to Playlist Dialog */}
      <Dialog
        open={playlistDialog}
        onClose={() => setPlaylistDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add to Playlist</DialogTitle>
        <DialogContent>
          <List>
            {playlists.map(playlist => (
              <ListItem
                button
                key={playlist._id}
                onClick={() => handleAddToPlaylist(playlist._id)}
              >
                <ListItemIcon>
                  <PlaylistPlay />
                </ListItemIcon>
                <ListItemText
                  primary={playlist.name}
                  secondary={`${playlist.videoCount} videos`}
                />
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPlaylistDialog(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem onClick={() => {
          navigate(`/video/${selectedVideo._id}`);
          setAnchorEl(null);
        }}>
          <PlayArrow fontSize="small" sx={{ mr: 1 }} /> Play
        </MenuItem>
        <MenuItem onClick={() => {
          setPlaylistDialog(true);
          setAnchorEl(null);
        }}>
          <PlaylistAdd fontSize="small" sx={{ mr: 1 }} /> Add to Playlist
        </MenuItem>
        <MenuItem onClick={() => {
          navigator.clipboard.writeText(`${window.location.origin}/video/${selectedVideo._id}`);
          toast.success('Link copied!');
          setAnchorEl(null);
        }}>
          <Share fontSize="small" sx={{ mr: 1 }} /> Share
        </MenuItem>
        <MenuItem onClick={() => {
          handleRemoveLike(selectedVideo._id);
          setAnchorEl(null);
        }}>
          <Delete fontSize="small" sx={{ mr: 1 }} /> Remove
        </MenuItem>
      </Menu>
    </Container>
  );
};

export default LikedVideos;