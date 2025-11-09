import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Box,
  IconButton,
  Button,
  Chip,
  TextField,
  InputAdornment,
  Select,
  FormControl,
  InputLabel,
  MenuItem,
  Skeleton,
  LinearProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Divider,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Badge
} from '@mui/material';
import {
  History as HistoryIcon,
  PlayArrow,
  Delete,
  Clear,
  Search,
  CalendarToday,
  AccessTime,
  Visibility,
  MoreVert,
  Pause,
  Check,
  WatchLater,
  Share,
  Download,
  Today,
  DateRange,
  FilterList,
  ViewList,
  ViewModule
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Dashboard.css';

const WatchHistory = () => {
  const navigate = useNavigate();
  const [historyData, setHistoryData] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [customDateRange, setCustomDateRange] = useState({ start: null, end: null });
  const [viewMode, setViewMode] = useState('grid');
  const [groupBy, setGroupBy] = useState('none');
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [stats, setStats] = useState({
    totalWatched: 0,
    totalTime: 0,
    todayCount: 0,
    weekCount: 0
  });

  useEffect(() => {
    fetchWatchHistory();
  }, []);

  useEffect(() => {
    filterHistory();
  }, [searchQuery, dateFilter, customDateRange, historyData]);

  const fetchWatchHistory = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/user/watch-history');
      const history = response.data.data;
      
      setHistoryData(history);
      calculateStats(history);
      
      if (groupBy !== 'none') {
        groupHistoryData(history);
      }
    } catch (error) {
      console.error('Error fetching watch history:', error);
      toast.error('Failed to load watch history');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (history) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const stats = {
      totalWatched: history.length,
      totalTime: history.reduce((sum, item) => sum + (item.watchedDuration || 0), 0),
      todayCount: history.filter(item => new Date(item.watchedAt) >= today).length,
      weekCount: history.filter(item => new Date(item.watchedAt) >= weekAgo).length
    };
    
    setStats(stats);
  };

  const filterHistory = () => {
    let filtered = [...historyData];
    
    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(item =>
        item.video?.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.video?.channel?.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Date filter
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    switch (dateFilter) {
      case 'today':
        filtered = filtered.filter(item => new Date(item.watchedAt) >= today);
        break;
      case 'week':
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        filtered = filtered.filter(item => new Date(item.watchedAt) >= weekAgo);
        break;
      case 'month':
        const monthAgo = new Date();
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        filtered = filtered.filter(item => new Date(item.watchedAt) >= monthAgo);
        break;
      case 'custom':
        if (customDateRange.start && customDateRange.end) {
          filtered = filtered.filter(item => {
            const date = new Date(item.watchedAt);
            return date >= customDateRange.start && date <= customDateRange.end;
          });
        }
        break;
      default:
        break;
    }
    
    setFilteredHistory(filtered);
  };

  const groupHistoryData = (data) => {
    if (groupBy === 'date') {
      const grouped = {};
      data.forEach(item => {
        const date = new Date(item.watchedAt).toDateString();
        if (!grouped[date]) {
          grouped[date] = [];
        }
        grouped[date].push(item);
      });
      return grouped;
    }
    return data;
  };

  const handleRemoveFromHistory = async (historyId) => {
    try {
      await axios.delete(`/api/user/watch-history/${historyId}`);
      setHistoryData(historyData.filter(item => item._id !== historyId));
      toast.success('Removed from watch history');
    } catch (error) {
      toast.error('Failed to remove from history');
    }
  };

  const handleClearHistory = async (period = 'all') => {
    try {
      await axios.delete(`/api/user/watch-history?period=${period}`);
      
      if (period === 'all') {
        setHistoryData([]);
      } else {
        fetchWatchHistory();
      }
      
      setClearDialogOpen(false);
      toast.success('Watch history cleared');
    } catch (error) {
      toast.error('Failed to clear history');
    }
  };

  const handleContinueWatching = (item) => {
    const progress = item.progress || 0;
    navigate(`/video/${item.video._id}?t=${Math.floor(item.watchedDuration * progress / 100)}`);
  };

  const formatWatchTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m watched`;
    }
    return `${minutes} min watched`;
  };

  const renderHistoryItem = (item, index) => (
    <Grid item xs={12} sm={6} md={4} lg={3} key={item._id}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
      >
        <Card className="history-card">
          <Box className="video-thumbnail-container">
            <CardMedia
              component="img"
              image={item.video?.thumbnail}
              alt={item.video?.title}
              className="video-thumbnail"
              onClick={() => handleContinueWatching(item)}
            />
            
            {item.progress && item.progress < 100 && (
              <LinearProgress
                variant="determinate"
                value={item.progress}
                className="watch-progress"
              />
            )}
            
            <Box className="video-overlay">
              {item.progress === 100 ? (
                <Chip
                  icon={<Check />}
                  label="Watched"
                  size="small"
                  className="watched-badge"
                />
              ) : item.progress > 0 ? (
                <Chip
                  label={`${item.progress}%`}
                  size="small"
                  className="progress-badge"
                />
              ) : null}
            </Box>
            
            <Box className="video-duration">
              {formatWatchTime(item.watchedDuration)}
            </Box>
          </Box>
          
          <CardContent>
            <Typography variant="subtitle2" className="video-title">
              {item.video?.title}
            </Typography>
            
            <Typography variant="caption" color="textSecondary">
              {item.video?.channel?.name}
            </Typography>
            
            <Box className="history-meta">
              <Typography variant="caption" color="textSecondary">
                <CalendarToday fontSize="small" />
                {new Date(item.watchedAt).toLocaleDateString()}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                <AccessTime fontSize="small" />
                {new Date(item.watchedAt).toLocaleTimeString()}
              </Typography>
            </Box>
            
            <Box className="history-actions">
              {item.progress < 100 && (
                <Button
                  size="small"
                  startIcon={<PlayArrow />}
                  onClick={() => handleContinueWatching(item)}
                >
                  Continue
                </Button>
              )}
              <IconButton
                size="small"
                onClick={() => handleRemoveFromHistory(item._id)}
              >
                <Delete />
              </IconButton>
            </Box>
          </CardContent>
        </Card>
      </motion.div>
    </Grid>
  );

  return (
    <Container maxWidth="xl" className="watch-history-container">
      {/* Header */}
      <Box className="page-header">
        <Box className="header-content">
          <Box className="header-title-section">
            <HistoryIcon className="page-icon" color="primary" />
            <Box>
              <Typography variant="h4" className="page-title">
                Watch History
              </Typography>
              <Box className="history-stats">
                <Chip
                  label={`${stats.totalWatched} videos`}
                  size="small"
                  variant="outlined"
                />
                <Chip
                  label={`${Math.floor(stats.totalTime / 3600)}h total`}
                  size="small"
                  variant="outlined"
                />
                <Chip
                  label={`${stats.todayCount} today`}
                  size="small"
                  color="primary"
                  variant="outlined"
                />
              </Box>
            </Box>
          </Box>
          
          <Box className="header-actions">
            <Button
              variant="outlined"
              startIcon={<Pause />}
              onClick={() => navigate('/settings/history')}
            >
              Pause History
            </Button>
            <Button
              variant="outlined"
              color="error"
              startIcon={<Clear />}
              onClick={() => setClearDialogOpen(true)}
            >
              Clear History
            </Button>
          </Box>
        </Box>
      </Box>

      {/* Filters */}
      <Box className="filters-section">
        <TextField
          placeholder="Search watch history..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          size="small"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
          className="search-field"
        />
        
        <FormControl size="small" className="date-filter">
          <InputLabel>Date Range</InputLabel>
          <Select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            label="Date Range"
          >
            <MenuItem value="all">All Time</MenuItem>
            <MenuItem value="today">Today</MenuItem>
            <MenuItem value="week">Last 7 Days</MenuItem>
            <MenuItem value="month">Last 30 Days</MenuItem>
            <MenuItem value="custom">Custom Range</MenuItem>
          </Select>
        </FormControl>
        
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={(e, newMode) => newMode && setViewMode(newMode)}
          size="small"
        >
          <ToggleButton value="grid">
            <ViewModule />
          </ToggleButton>
          <ToggleButton value="list">
            <ViewList />
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Content */}
      {loading ? (
        <Grid container spacing={3} sx={{ mt: 2 }}>
          {[...Array(8)].map((_, index) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
              <Card>
                <Skeleton variant="rectangular" height={180} />
                <CardContent>
                  <Skeleton variant="text" />
                  <Skeleton variant="text" width="60%" />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : filteredHistory.length > 0 ? (
        <Grid container spacing={3} sx={{ mt: 2 }}>
          {filteredHistory.map((item, index) => renderHistoryItem(item, index))}
        </Grid>
      ) : (
        <Box className="empty-state">
          <HistoryIcon fontSize="large" color="disabled" />
          <Typography variant="h6">No watch history</Typography>
          <Typography variant="body2" color="textSecondary">
            Your watch history will appear here
          </Typography>
        </Box>
      )}

      {/* Clear History Dialog */}
      <Dialog
        open={clearDialogOpen}
        onClose={() => setClearDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Clear Watch History</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            This action cannot be undone
          </Alert>
          <List>
            <ListItem button onClick={() => handleClearHistory('today')}>
              <ListItemAvatar>
                <Avatar>
                  <Today />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary="Clear today's history"
                secondary={`${stats.todayCount} videos`}
              />
            </ListItem>
            <ListItem button onClick={() => handleClearHistory('all')}>
              <ListItemAvatar>
                <Avatar>
                  <Clear />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary="Clear all history"
                secondary={`${stats.totalWatched} videos`}
              />
            </ListItem>
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClearDialogOpen(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default WatchHistory;