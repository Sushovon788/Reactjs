import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardMedia,
  IconButton,
  Button,
  Chip,
  Paper,
  TextField,
  InputAdornment,
  FormControl,
  Select,
  MenuItem,
  InputLabel,
  Skeleton,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  LinearProgress,
  Avatar,
  Switch
} from '@mui/material';
import {
  History as HistoryIcon,
  PlayArrow,
  Delete,
  Search,
  VideoLibrary,
  CalendarToday,
  Schedule,
  Visibility,
  DeleteSweep,
  Pause,
  Settings,
  TrendingUp,
  CheckCircle
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Dashboard.css';

const WatchHistory = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [groupByDate, setGroupByDate] = useState(true);
  const [pauseHistory, setPauseHistory] = useState(false);
  const [clearDialog, setClearDialog] = useState(false);
  const [settingsDialog, setSettingsDialog] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [statistics, setStatistics] = useState({
    totalWatched: 0,
    totalTime: 0,
    todayCount: 0,
    weekCount: 0,
    categories: {}
  });

  useEffect(() => {
    fetchWatchHistory();
    loadSettings();
  }, []);

  useEffect(() => {
    filterHistory();
  }, [history, searchQuery, dateFilter, sortBy]);

  const fetchWatchHistory = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/user/watch-history');
      
      // Mock enriched data
      const enrichedHistory = response.data.data.map(item => ({
        ...item,
        watchedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        progress: Math.floor(Math.random() * 100),
        duration: Math.floor(Math.random() * 3600) + 300,
        video: {
          ...item.video,
          views: Math.floor(Math.random() * 100000),
          channel: {
            name: `Channel ${Math.floor(Math.random() * 100)}`,
            avatar: null
          }
        }
      }));
      
      setHistory(enrichedHistory);
      calculateStatistics(enrichedHistory);
    } catch (error) {
      toast.error('Failed to load watch history');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadSettings = () => {
    const settings = JSON.parse(localStorage.getItem('historySettings') || '{}');
    setPauseHistory(settings.pauseHistory || false);
    setGroupByDate(settings.groupByDate !== false);
  };

  const saveSettings = () => {
    const settings = {
      pauseHistory,
      groupByDate
    };
    localStorage.setItem('historySettings', JSON.stringify(settings));
    toast.success('Settings saved');
    setSettingsDialog(false);
  };

  const calculateStatistics = (data) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const stats = {
      totalWatched: data.length,
      totalTime: data.reduce((acc, item) => acc + (item.duration * item.progress / 100), 0),
      todayCount: data.filter(item => item.watchedAt >= today).length,
      weekCount: data.filter(item => item.watchedAt >= weekAgo).length,
      categories: {}
    };
    
    data.forEach(item => {
      const category = item.video.category || 'Uncategorized';
      stats.categories[category] = (stats.categories[category] || 0) + 1;
    });
    
    setStatistics(stats);
  };

  const filterHistory = () => {
    let filtered = [...history];
    
    // Apply search
    if (searchQuery) {
      filtered = filtered.filter(item =>
        item.video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.video.channel?.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply date filter
    const now = new Date();
    switch (dateFilter) {
      case 'today':
        filtered = filtered.filter(item => 
          item.watchedAt >= new Date(now.getFullYear(), now.getMonth(), now.getDate())
        );
        break;
      case 'week':
        filtered = filtered.filter(item => 
          item.watchedAt >= new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        );
        break;
      case 'month':
        filtered = filtered.filter(item => 
          item.watchedAt >= new Date(now.getFullYear(), now.getMonth(), 1)
        );
        break;
    }
    
    // Apply sorting
    switch (sortBy) {
      case 'recent':
        filtered.sort((a, b) => b.watchedAt - a.watchedAt);
        break;
      case 'oldest':
        filtered.sort((a, b) => a.watchedAt - b.watchedAt);
        break;
      case 'progress':
        filtered.sort((a, b) => b.progress - a.progress);
        break;
      case 'alphabetical':
        filtered.sort((a, b) => a.video.title.localeCompare(b.video.title));
        break;
    }
    
    setFilteredHistory(filtered);
  };

  const handleRemoveItem = async (itemId) => {
    try {
      await axios.delete(`/api/user/watch-history/${itemId}`);
      setHistory(history.filter(item => item._id !== itemId));
      toast.success('Removed from history');
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  const handleClearHistory = async () => {
    try {
      await axios.delete('/api/user/watch-history');
      setHistory([]);
      setClearDialog(false);
      toast.success('Watch history cleared');
    } catch (error) {
      toast.error('Failed to clear history');
    }
  };

  const handleBulkRemove = async () => {
    if (selectedItems.length === 0) return;
    
    try {
      await axios.post('/api/user/watch-history/remove', {
        items: selectedItems
      });
      setHistory(history.filter(item => !selectedItems.includes(item._id)));
      setSelectedItems([]);
      toast.success('Selected items removed');
    } catch (error) {
      toast.error('Failed to remove items');
    }
  };

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const formatDate = (date) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    
    if (date >= today) {
      return 'Today';
    } else if (date >= yesterday) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  const groupHistoryByDate = () => {
    const groups = {};
    
    filteredHistory.forEach(item => {
      const dateKey = formatDate(item.watchedAt);
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(item);
    });
    
    return groups;
  };

  const renderHistoryItem = (item) => (
    <motion.div
      key={item._id}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="history-item">
        <Box className="history-item-content">
          <Box className="video-info">
            <Box className="thumbnail-container">
              <CardMedia
                component="img"
                image={item.video.thumbnail || '/placeholder-video.jpg'}
                alt={item.video.title}
                className="video-thumbnail"
                onClick={() => navigate(`/video/${item.video._id}`)}
              />
              <Box className="progress-overlay">
                <LinearProgress
                  variant="determinate"
                  value={item.progress}
                  className="watch-progress"
                />
              </Box>
              <Box className="duration-badge">
                {formatDuration(item.duration)}
              </Box>
            </Box>
            
            <Box className="video-details">
              <Typography variant="h6" className="video-title">
                {item.video.title}
              </Typography>
              <Box className="channel-info">
                <Avatar sx={{ width: 20, height: 20 }}>
                  {item.video.channel?.name?.charAt(0)}
                </Avatar>
                <Typography variant="body2" color="textSecondary">
                  {item.video.channel?.name}
                </Typography>
              </Box>
              <Box className="watch-info">
                <Chip
                  icon={<Schedule />}
                  label={`Watched ${item.progress}%`}
                  size="small"
                  variant="outlined"
                />
                <Chip
                  icon={<Visibility />}
                  label={`${item.video.views.toLocaleString()} views`}
                  size="small"
                  variant="outlined"
                />
              </Box>
            </Box>
          </Box>
          
          <Box className="item-actions">
            <IconButton onClick={() => navigate(`/video/${item.video._id}?t=${item.progress}`)}>
              {item.progress < 100 ? <PlayArrow /> : <CheckCircle color="success" />}
            </IconButton>
            <IconButton onClick={() => handleRemoveItem(item._id)}>
              <Delete />
            </IconButton>
          </Box>
        </Box>
      </Card>
    </motion.div>
  );

  return (
    <Container maxWidth="xl" className="watch-history-container">
      {/* Header */}
      <Box className="page-header">
        <Box className="header-content">
          <HistoryIcon className="header-icon" />
          <Box>
            <Typography variant="h4" className="page-title">
              Watch History
            </Typography>
            <Typography variant="body1" color="textSecondary">
              {pauseHistory ? 'History paused' : `${statistics.totalWatched} videos watched`}
            </Typography>
          </Box>
        </Box>
        
        <Box className="header-actions">
          <Button
            variant="outlined"
            startIcon={pauseHistory ? <PlayArrow /> : <Pause />}
            onClick={() => setPauseHistory(!pauseHistory)}
          >
            {pauseHistory ? 'Resume' : 'Pause'} History
          </Button>
          <IconButton onClick={() => setSettingsDialog(true)}>
            <Settings />
          </IconButton>
        </Box>
      </Box>

      {/* Statistics */}
      <Grid container spacing={2} className="stats-cards">
        <Grid item xs={12} sm={3}>
          <Paper className="stat-card">
            <VideoLibrary className="stat-icon" />
            <Box>
              <Typography variant="h5">{statistics.totalWatched}</Typography>
              <Typography variant="body2">Total Videos</Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={3}>
          <Paper className="stat-card">
            <Schedule className="stat-icon" />
            <Box>
              <Typography variant="h5">{formatDuration(statistics.totalTime)}</Typography>
              <Typography variant="body2">Watch Time</Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={3}>
          <Paper className="stat-card">
            <CalendarToday className="stat-icon" />
            <Box>
              <Typography variant="h5">{statistics.todayCount}</Typography>
              <Typography variant="body2">Today</Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={3}>
          <Paper className="stat-card">
            <TrendingUp className="stat-icon" />
            <Box>
              <Typography variant="h5">{statistics.weekCount}</Typography>
              <Typography variant="body2">This Week</Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper className="filters-section">
        <Box className="filter-controls">
          <TextField
            placeholder="Search history..."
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
          
          <FormControl className="filter-select">
            <InputLabel>Date Range</InputLabel>
            <Select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              label="Date Range"
            >
              <MenuItem value="all">All Time</MenuItem>
              <MenuItem value="today">Today</MenuItem>
              <MenuItem value="week">This Week</MenuItem>
              <MenuItem value="month">This Month</MenuItem>
            </Select>
          </FormControl>
          
          <FormControl className="sort-select">
            <InputLabel>Sort By</InputLabel>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              label="Sort By"
            >
              <MenuItem value="recent">Most Recent</MenuItem>
              <MenuItem value="oldest">Oldest First</MenuItem>
              <MenuItem value="progress">Watch Progress</MenuItem>
              <MenuItem value="alphabetical">Alphabetical</MenuItem>
            </Select>
          </FormControl>
          
          <Button
            variant="outlined"
            startIcon={<DeleteSweep />}
            onClick={() => setClearDialog(true)}
            color="error"
          >
            Clear All
          </Button>
        </Box>
      </Paper>

      {/* History List */}
      {loading ? (
        <Box>
          {[...Array(5)].map((_, index) => (
            <Skeleton key={index} variant="rectangular" height={100} sx={{ mb: 2 }} />
          ))}
        </Box>
      ) : filteredHistory.length === 0 ? (
        <Box className="empty-state">
          <HistoryIcon fontSize="large" color="disabled" />
          <Typography variant="h6" color="textSecondary">
            No watch history
          </Typography>
          <Typography variant="body2" color="textSecondary">
            {pauseHistory ? 'History is paused' : 'Videos you watch will appear here'}
          </Typography>
        </Box>
      ) : groupByDate ? (
        <Box className="grouped-history">
          {Object.entries(groupHistoryByDate()).map(([date, items]) => (
            <Box key={date} className="history-group">
              <Typography variant="h6" className="group-date">
                {date}
              </Typography>
              <AnimatePresence>
                {items.map(item => renderHistoryItem(item))}
              </AnimatePresence>
            </Box>
          ))}
        </Box>
      ) : (
        <Box className="history-list">
          <AnimatePresence>
            {filteredHistory.map(item => renderHistoryItem(item))}
          </AnimatePresence>
        </Box>
      )}

      {/* Clear History Dialog */}
      <Dialog
        open={clearDialog}
        onClose={() => setClearDialog(false)}
      >
        <DialogTitle>Clear Watch History?</DialogTitle>
        <DialogContent>
          <Alert severity="warning">
            This will permanently delete your entire watch history. This action cannot be undone.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClearDialog(false)}>Cancel</Button>
          <Button onClick={handleClearHistory} color="error" variant="contained">
            Clear History
          </Button>
        </DialogActions>
      </Dialog>

      {/* Settings Dialog */}
      <Dialog
        open={settingsDialog}
        onClose={() => setSettingsDialog(false)}
      >
        <DialogTitle>History Settings</DialogTitle>
        <DialogContent>
          <List>
            <ListItem>
              <ListItemText
                primary="Pause watch history"
                secondary="Temporarily stop recording videos you watch"
              />
              <Switch
                checked={pauseHistory}
                onChange={(e) => setPauseHistory(e.target.checked)}
              />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Group by date"
                secondary="Organize history by date watched"
              />
              <Switch
                checked={groupByDate}
                onChange={(e) => setGroupByDate(e.target.checked)}
              />
            </ListItem>
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSettingsDialog(false)}>Cancel</Button>
          <Button onClick={saveSettings} variant="contained">
            Save Settings
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default WatchHistory;