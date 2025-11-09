import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  IconButton,
  AvatarGroup,
  Button,
  Avatar,
  Chip,
  Divider,
  Menu,
  MenuItem,
  Tabs,
  Tab,
  Badge,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Switch,
  FormControlLabel,
  Select,
  FormControl,
  InputLabel,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Collapse,
  Alert,
  Checkbox,
  Skeleton,
  Container
} from '@mui/material';
import {
  Notifications,
  NotificationsActive,
  NotificationsOff,
  MoreVert,
  Check,
  CheckCircle,
  Delete,
  DeleteSweep,
  Settings,
  FilterList,
  Sort,
  MarkEmailRead,
  Favorite,
  Comment,
  VideoLibrary,
  PersonAdd,
  Star,
  TrendingUp,
  Info,
  Warning,
  Error as ErrorIcon,
  Close,
  Schedule,
  Update,
  PlayCircle,
  ThumbUp,
  Reply,
  Group,
  Email,
  LocalOffer,
  Celebration,
  School,
  EmojiEvents,
  ExpandMore,
  ExpandLess,
  Circle,
  DoneAll
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Notifications.css';

const notificationIcons = {
  like: <ThumbUp className="notification-icon like" />,
  comment: <Comment className="notification-icon comment" />,
  reply: <Reply className="notification-icon reply" />,
  follow: <PersonAdd className="notification-icon follow" />,
  video: <VideoLibrary className="notification-icon video" />,
  quiz: <School className="notification-icon quiz" />,
  achievement: <EmojiEvents className="notification-icon achievement" />,
  system: <Info className="notification-icon system" />,
  update: <Update className="notification-icon update" />,
  promotion: <LocalOffer className="notification-icon promotion" />,
  celebration: <Celebration className="notification-icon celebration" />,
  trending: <TrendingUp className="notification-icon trending" />,
  star: <Star className="notification-icon star" />,
  group: <Group className="notification-icon group" />,
  email: <Email className="notification-icon email" />,
  warning: <Warning className="notification-icon warning" />,
  error: <ErrorIcon className="notification-icon error" />
};

const NotificationCenter = () => {
  const navigate = useNavigate();
  const audioRef = useRef(null);
  const notificationSound = useRef(new Audio('/sounds/notification.mp3'));

  const [notifications, setNotifications] = useState([]);
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState(0);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [filterMenuAnchor, setFilterMenuAnchor] = useState(null);
  const [sortBy, setSortBy] = useState('newest');
  const [filterType, setFilterType] = useState('all');
  const [selectedNotifications, setSelectedNotifications] = useState([]);
  const [bulkMode, setBulkMode] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState({});
  const [unreadCount, setUnreadCount] = useState(0);

  const [settings, setSettings] = useState({
    soundEnabled: true,
    emailNotifications: true,
    pushNotifications: true,
    notifyOnLikes: true,
    notifyOnComments: true,
    notifyOnFollows: true,
    notifyOnVideoUploads: true,
    notifyOnSystemUpdates: true,
    groupSimilar: true,
    markReadOnClick: true
  });

  const [stats, setStats] = useState({
    total: 0,
    unread: 0,
    today: 0,
    thisWeek: 0
  });

  useEffect(() => {
    // fetchNotifications();
    loadSettings();
    
    // Setup WebSocket for real-time notifications
    const ws = new WebSocket(process.env.REACT_APP_WS_URL || 'ws://localhost:5000');
    
    ws.onmessage = (event) => {
      const newNotification = JSON.parse(event.data);
      handleNewNotification(newNotification);
    };
    
    return () => ws.close();
  }, []);

  useEffect(() => {
    filterAndSortNotifications();
  }, [notifications, selectedTab, sortBy, filterType]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/notifications');
      const notificationsData = response.data.data;
      
      setNotifications(notificationsData);
      calculateStats(notificationsData);
      
      const unread = notificationsData.filter(n => !n.isRead).length;
      setUnreadCount(unread);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const loadSettings = () => {
    const savedSettings = localStorage.getItem('notificationSettings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  };

  const saveSettings = (newSettings) => {
    setSettings(newSettings);
    localStorage.setItem('notificationSettings', JSON.stringify(newSettings));
  };

  const calculateStats = (notificationsData) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    setStats({
      total: notificationsData.length,
      unread: notificationsData.filter(n => !n.isRead).length,
      today: notificationsData.filter(n => new Date(n.createdAt) >= today).length,
      thisWeek: notificationsData.filter(n => new Date(n.createdAt) >= weekAgo).length
    });
  };

  const handleNewNotification = (notification) => {
    setNotifications(prev => [notification, ...prev]);
    setUnreadCount(prev => prev + 1);
    
    // Play sound if enabled
    if (settings.soundEnabled) {
      notificationSound.current.play().catch(err => console.log('Sound play failed:', err));
    }
    
    // Show toast notification
    toast.custom((t) => (
      <Box className="toast-notification" onClick={() => handleNotificationClick(notification)}>
        <Avatar src={notification.sender?.avatar}>
          {notificationIcons[notification.type] || <Notifications />}
        </Avatar>
        <Box className="toast-content">
          <Typography variant="subtitle2">{notification.title}</Typography>
          <Typography variant="body2">{notification.message}</Typography>
        </Box>
      </Box>
    ));
  };

  const filterAndSortNotifications = () => {
    let filtered = [...notifications];
    
    // Filter by tab
    switch (selectedTab) {
      case 1: // Unread
        filtered = filtered.filter(n => !n.isRead);
        break;
      case 2: // Important
        filtered = filtered.filter(n => n.isImportant);
        break;
      case 3: // Mentions
        filtered = filtered.filter(n => n.type === 'mention' || n.type === 'reply');
        break;
      default:
        break;
    }
    
    // Filter by type
    if (filterType !== 'all') {
      filtered = filtered.filter(n => n.type === filterType);
    }
    
    // Sort
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'unread':
        filtered.sort((a, b) => (a.isRead ? 1 : -1) - (b.isRead ? 1 : -1));
        break;
      default:
        break;
    }
    
    // Group similar notifications if enabled
    if (settings.groupSimilar) {
      filtered = groupNotifications(filtered);
    }
    
    setFilteredNotifications(filtered);
  };

  const groupNotifications = (notificationsList) => {
    const grouped = [];
    const groups = {};
    
    notificationsList.forEach(notification => {
      const key = `${notification.type}-${notification.relatedItem}`;
      
      if (notification.type === 'like' || notification.type === 'follow') {
        if (!groups[key]) {
          groups[key] = {
            ...notification,
            isGroup: true,
            groupedItems: [notification],
            groupCount: 1
          };
        } else {
          groups[key].groupCount++;
          groups[key].groupedItems.push(notification);
          groups[key].createdAt = notification.createdAt; // Use latest timestamp
        }
      } else {
        grouped.push(notification);
      }
    });
    
    // Add grouped notifications
    Object.values(groups).forEach(group => {
      grouped.push(group);
    });
    
    return grouped.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  };

  const handleNotificationClick = async (notification) => {
    // Mark as read if setting enabled
    if (settings.markReadOnClick && !notification.isRead) {
      await markAsRead(notification._id);
    }
    
    // Navigate to related content
    if (notification.link) {
      navigate(notification.link);
    } else if (notification.relatedVideo) {
      navigate(`/video/${notification.relatedVideo}`);
    } else if (notification.relatedComment) {
      navigate(`/video/${notification.relatedVideo}#comment-${notification.relatedComment}`);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await axios.patch(`/api/notifications/${notificationId}/read`);
      setNotifications(prev => 
        prev.map(n => n._id === notificationId ? { ...n, isRead: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.patch('/api/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch (error) {
      toast.error('Failed to mark all as read');
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      await axios.delete(`/api/notifications/${notificationId}`);
      setNotifications(prev => prev.filter(n => n._id !== notificationId));
      toast.success('Notification deleted');
    } catch (error) {
      toast.error('Failed to delete notification');
    }
  };

  const deleteAllRead = async () => {
    try {
      await axios.delete('/api/notifications/read');
      setNotifications(prev => prev.filter(n => !n.isRead));
      toast.success('All read notifications deleted');
    } catch (error) {
      toast.error('Failed to delete notifications');
    }
  };

  const handleBulkAction = async (action) => {
    try {
      switch (action) {
        case 'read':
          await axios.patch('/api/notifications/bulk-read', {
            ids: selectedNotifications
          });
          setNotifications(prev =>
            prev.map(n => selectedNotifications.includes(n._id) ? { ...n, isRead: true } : n)
          );
          toast.success('Selected notifications marked as read');
          break;
        case 'delete':
          await axios.delete('/api/notifications/bulk', {
            data: { ids: selectedNotifications }
          });
          setNotifications(prev =>
            prev.filter(n => !selectedNotifications.includes(n._id))
          );
          toast.success('Selected notifications deleted');
          break;
        default:
          break;
      }
      setSelectedNotifications([]);
      setBulkMode(false);
    } catch (error) {
      toast.error('Failed to perform bulk action');
    }
  };

  const toggleNotificationSelection = (notificationId) => {
    setSelectedNotifications(prev =>
      prev.includes(notificationId)
        ? prev.filter(id => id !== notificationId)
        : [...prev, notificationId]
    );
  };

  const toggleGroupExpand = (groupId) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupId]: !prev[groupId]
    }));
  };

  const handleMenuOpen = (event, notification) => {
    setAnchorEl(event.currentTarget);
    setSelectedNotification(notification);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const renderNotification = (notification) => {
    const isSelected = selectedNotifications.includes(notification._id);
    const icon = notificationIcons[notification.type] || <Notifications />;
    
    if (notification.isGroup) {
      const isExpanded = expandedGroups[notification._id];
      
      return (
        <motion.div
          key={notification._id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
        >
          <ListItem
            className={`notification-item group ${!notification.isRead ? 'unread' : ''}`}
            onClick={() => toggleGroupExpand(notification._id)}
          >
            {bulkMode && (
              <Checkbox
                checked={isSelected}
                onChange={(e) => {
                  e.stopPropagation();
                  toggleNotificationSelection(notification._id);
                }}
              />
            )}
            
            <ListItemAvatar>
              <Badge
                badgeContent={notification.groupCount}
                color="primary"
                className="group-badge"
              >
                <AvatarGroup max={3} className="avatar-group">
                  {notification.groupedItems.slice(0, 3).map((item, idx) => (
                    <Avatar key={idx} src={item.sender?.avatar} />
                  ))}
                </AvatarGroup>
              </Badge>
            </ListItemAvatar>
            
            <ListItemText
              primary={
                <Box className="notification-header">
                  <Typography variant="subtitle2">
                    {notification.groupCount} {notification.type}s
                  </Typography>
                  {!notification.isRead && <Circle className="unread-dot" />}
                </Box>
              }
              secondary={
                <>
                  <Typography variant="body2" className="notification-message">
                    {notification.groupedItems[0].sender?.name} 
                    {notification.groupCount > 1 && ` and ${notification.groupCount - 1} others`}
                    {' '}{notification.message}
                  </Typography>
                  <Typography variant="caption" className="notification-time">
                    {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                  </Typography>
                </>
              }
            />
            
            <ListItemSecondaryAction>
              {isExpanded ? <ExpandLess /> : <ExpandMore />}
            </ListItemSecondaryAction>
          </ListItem>
          
          <Collapse in={isExpanded}>
            <List className="grouped-notifications">
              {notification.groupedItems.map(item => (
                <ListItem
                  key={item._id}
                  className="grouped-notification-item"
                  onClick={() => handleNotificationClick(item)}
                >
                  <ListItemAvatar>
                    <Avatar src={item.sender?.avatar}>
                      {item.sender?.name?.charAt(0)}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={item.sender?.name}
                    secondary={formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                  />
                </ListItem>
              ))}
            </List>
          </Collapse>
        </motion.div>
      );
    }
    
    return (
      <motion.div
        key={notification._id}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
      >
        <ListItem
          className={`notification-item ${!notification.isRead ? 'unread' : ''} ${notification.isImportant ? 'important' : ''}`}
          onClick={() => handleNotificationClick(notification)}
        >
          {bulkMode && (
            <Checkbox
              checked={isSelected}
              onChange={(e) => {
                e.stopPropagation();
                toggleNotificationSelection(notification._id);
              }}
            />
          )}
          
          <ListItemAvatar>
            <Avatar src={notification.sender?.avatar} className="notification-avatar">
              {icon}
            </Avatar>
          </ListItemAvatar>
          
          <ListItemText
            primary={
              <Box className="notification-header">
                <Typography variant="subtitle2" className="notification-title">
                  {notification.title}
                </Typography>
                {!notification.isRead && <Circle className="unread-dot" />}
                {notification.isImportant && <Star className="important-icon" />}
              </Box>
            }
            secondary={
              <>
                <Typography variant="body2" className="notification-message">
                  {notification.message}
                </Typography>
                <Box className="notification-meta">
                  <Typography variant="caption" className="notification-time">
                    {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                  </Typography>
                  {notification.category && (
                    <Chip
                      label={notification.category}
                      size="small"
                      className="notification-category"
                    />
                  )}
                </Box>
              </>
            }
          />
          
          <ListItemSecondaryAction>
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                handleMenuOpen(e, notification);
              }}
            >
              <MoreVert />
            </IconButton>
          </ListItemSecondaryAction>
        </ListItem>
        <Divider />
      </motion.div>
    );
  };

  return (
    <Container maxWidth="md" className="notification-center">
      <Box className="notification-header">
        <Box className="header-content">
          <Box className="header-title">
            <NotificationsActive className="header-icon" />
            <Box>
              <Typography variant="h4">Notifications</Typography>
              <Typography variant="body2" color="textSecondary">
                {stats.unread} unread • {stats.total} total
              </Typography>
            </Box>
          </Box>
          
          <Box className="header-actions">
            {bulkMode ? (
              <>
                <Typography variant="body2">
                  {selectedNotifications.length} selected
                </Typography>
                <Button
                  size="small"
                  startIcon={<Check />}
                  onClick={() => handleBulkAction('read')}
                  disabled={selectedNotifications.length === 0}
                >
                  Mark Read
                </Button>
                <Button
                  size="small"
                  startIcon={<Delete />}
                  onClick={() => handleBulkAction('delete')}
                  disabled={selectedNotifications.length === 0}
                  color="error"
                >
                  Delete
                </Button>
                <Button
                  size="small"
                  onClick={() => {
                    setBulkMode(false);
                    setSelectedNotifications([]);
                  }}
                >
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Tooltip title="Bulk Actions">
                  <IconButton onClick={() => setBulkMode(true)}>
                    <CheckCircle />
                  </IconButton>
                </Tooltip>
                
                <Tooltip title="Mark All Read">
                  <IconButton onClick={markAllAsRead}>
                    <DoneAll />
                  </IconButton>
                </Tooltip>
                
                <Tooltip title="Delete All Read">
                  <IconButton onClick={deleteAllRead}>
                    <DeleteSweep />
                  </IconButton>
                </Tooltip>
                
                <Tooltip title="Filter">
                  <IconButton onClick={(e) => setFilterMenuAnchor(e.currentTarget)}>
                    <FilterList />
                  </IconButton>
                </Tooltip>
                
                <Tooltip title="Settings">
                  <IconButton onClick={() => setSettingsOpen(true)}>
                    <Settings />
                  </IconButton>
                </Tooltip>
              </>
            )}
          </Box>
        </Box>
        
        <Tabs
          value={selectedTab}
          onChange={(e, value) => setSelectedTab(value)}
          className="notification-tabs"
        >
          <Tab label="All" />
          <Tab 
            label={
              <Badge badgeContent={stats.unread} color="error">
                Unread
              </Badge>
            } 
          />
          <Tab label="Important" />
          <Tab label="Mentions" />
        </Tabs>
      </Box>

      <Paper className="notification-list-container">
        {loading ? (
          <Box className="loading-skeleton">
            {[...Array(5)].map((_, index) => (
              <Box key={index} className="skeleton-item">
                <Skeleton variant="circular" width={40} height={40} />
                <Box sx={{ flex: 1, ml: 2 }}>
                  <Skeleton variant="text" />
                  <Skeleton variant="text" width="60%" />
                </Box>
              </Box>
            ))}
          </Box>
        ) : filteredNotifications.length > 0 ? (
          <List className="notification-list">
            <AnimatePresence>
              {filteredNotifications.map(renderNotification)}
            </AnimatePresence>
          </List>
        ) : (
          <Box className="empty-state">
            <NotificationsOff fontSize="large" color="disabled" />
            <Typography variant="h6">No notifications</Typography>
            <Typography variant="body2" color="textSecondary">
              You're all caught up!
            </Typography>
          </Box>
        )}
      </Paper>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => {
          markAsRead(selectedNotification?._id);
          handleMenuClose();
        }}>
          <MarkEmailRead fontSize="small" sx={{ mr: 1 }} />
          Mark as Read
        </MenuItem>
        <MenuItem onClick={() => {
          handleNotificationClick(selectedNotification);
          handleMenuClose();
        }}>
          <PlayCircle fontSize="small" sx={{ mr: 1 }} />
          View Content
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => {
          deleteNotification(selectedNotification?._id);
          handleMenuClose();
        }} sx={{ color: 'error.main' }}>
          <Delete fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Filter Menu */}
      <Menu
        anchorEl={filterMenuAnchor}
        open={Boolean(filterMenuAnchor)}
        onClose={() => setFilterMenuAnchor(null)}
      >
        <MenuItem>
          <FormControl fullWidth size="small">
            <InputLabel>Filter by Type</InputLabel>
            <Select
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value);
                setFilterMenuAnchor(null);
              }}
              label="Filter by Type"
            >
              <MenuItem value="all">All Types</MenuItem>
              <MenuItem value="like">Likes</MenuItem>
              <MenuItem value="comment">Comments</MenuItem>
              <MenuItem value="follow">Follows</MenuItem>
              <MenuItem value="video">Videos</MenuItem>
              <MenuItem value="system">System</MenuItem>
            </Select>
          </FormControl>
        </MenuItem>
        <MenuItem>
          <FormControl fullWidth size="small">
            <InputLabel>Sort By</InputLabel>
            <Select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setFilterMenuAnchor(null);
              }}
              label="Sort By"
            >
              <MenuItem value="newest">Newest First</MenuItem>
              <MenuItem value="oldest">Oldest First</MenuItem>
              <MenuItem value="unread">Unread First</MenuItem>
            </Select>
          </FormControl>
        </MenuItem>
      </Menu>

      {/* Settings Dialog */}
      <Dialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Notification Settings</DialogTitle>
        <DialogContent>
          <Box className="settings-section">
            <Typography variant="subtitle1" gutterBottom>
              General
            </Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={settings.soundEnabled}
                  onChange={(e) => saveSettings({ ...settings, soundEnabled: e.target.checked })}
                />
              }
              label="Sound notifications"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={settings.groupSimilar}
                  onChange={(e) => saveSettings({ ...settings, groupSimilar: e.target.checked })}
                />
              }
              label="Group similar notifications"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={settings.markReadOnClick}
                  onChange={(e) => saveSettings({ ...settings, markReadOnClick: e.target.checked })}
                />
              }
              label="Mark as read when clicked"
            />
          </Box>
          
          <Divider sx={{ my: 2 }} />
          
          <Box className="settings-section">
            <Typography variant="subtitle1" gutterBottom>
              Notification Types
            </Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={settings.notifyOnLikes}
                  onChange={(e) => saveSettings({ ...settings, notifyOnLikes: e.target.checked })}
                />
              }
              label="Likes on your content"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={settings.notifyOnComments}
                  onChange={(e) => saveSettings({ ...settings, notifyOnComments: e.target.checked })}
                />
              }
              label="Comments on your content"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={settings.notifyOnFollows}
                  onChange={(e) => saveSettings({ ...settings, notifyOnFollows: e.target.checked })}
                />
              }
              label="New followers"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={settings.notifyOnVideoUploads}
                  onChange={(e) => saveSettings({ ...settings, notifyOnVideoUploads: e.target.checked })}
                />
              }
              label="Video uploads from followed users"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={settings.notifyOnSystemUpdates}
                  onChange={(e) => saveSettings({ ...settings, notifyOnSystemUpdates: e.target.checked })}
                />
              }
              label="System updates and announcements"
            />
          </Box>
          
          <Divider sx={{ my: 2 }} />
          
          <Box className="settings-section">
            <Typography variant="subtitle1" gutterBottom>
              Channels
            </Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={settings.emailNotifications}
                  onChange={(e) => saveSettings({ ...settings, emailNotifications: e.target.checked })}
                />
              }
              label="Email notifications"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={settings.pushNotifications}
                  onChange={(e) => saveSettings({ ...settings, pushNotifications: e.target.checked })}
                />
              }
              label="Push notifications"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSettingsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default NotificationCenter;