import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  InputBase,
  Badge,
  Avatar,
  Menu,
  MenuItem,
  Box,
  Tooltip,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemAvatar,
  Chip,
  Button,
  Popover,
  Card,
  CardContent,
  LinearProgress,
  alpha,
  styled
} from '@mui/material';
import {
  Menu as MenuIcon,
  Search as SearchIcon,
  Notifications,
  Settings,
  Logout,
  DarkMode,
  LightMode,
  School,
  VideoLibrary,
  Quiz,
  EmojiEvents,
  Clear,
  History,
  ArrowDropDown,
  Person,
  Dashboard,
  Help,
  Feedback,
  Security,
  Payment,
  Upload,
  Fullscreen,
  FullscreenExit,
  Mic,
  MicOff,
  CameraAlt,
  Cast,
  Speed
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Common.css';

const Search = styled('div')(({ theme }) => ({
  position: 'relative',
  borderRadius: theme.shape.borderRadius * 2,
  backgroundColor: alpha(theme.palette.common.white, 0.15),
  '&:hover': {
    backgroundColor: alpha(theme.palette.common.white, 0.25),
  },
  marginRight: theme.spacing(2),
  marginLeft: 0,
  width: '100%',
  [theme.breakpoints.up('sm')]: {
    marginLeft: theme.spacing(3),
    width: 'auto',
  },
}));

const SearchIconWrapper = styled('div')(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: '100%',
  position: 'absolute',
  pointerEvents: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: 'inherit',
  '& .MuiInputBase-input': {
    padding: theme.spacing(1, 1, 1, 0),
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    transition: theme.transitions.create('width'),
    width: '100%',
    [theme.breakpoints.up('md')]: {
      width: '30ch',
      '&:focus': {
        width: '40ch',
      },
    },
  },
}));

const Header = ({ onDrawerToggle, drawerOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const searchRef = useRef(null);
  
  // Redux state
  const user = useSelector(state => state.auth?.user);
  const theme = useSelector(state => state.settings?.theme || 'light');
  const notifications = useSelector(state => state.notifications?.list || []);
  
  // Local state
  const [anchorEl, setAnchorEl] = useState(null);
  const [notificationAnchor, setNotificationAnchor] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isStreaming, setIsStreaming] = useState(false);
  const [quickActions, setQuickActions] = useState(null);
  const [userStats, setUserStats] = useState({
    streak: 0,
    points: 0,
    level: 1,
    progress: 0
  });

  useEffect(() => {
    // Load search history
    const history = JSON.parse(localStorage.getItem('searchHistory') || '[]');
    setSearchHistory(history);
    
    // Count unread notifications
    const unread = notifications.filter(n => !n.isRead).length;
    setUnreadCount(unread);
    
    // Fetch user stats
    fetchUserStats();
    
    // Check fullscreen status
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [notifications]);

  const fetchUserStats = async () => {
    try {
      const response = await axios.get('/api/user/stats');
      setUserStats(response.data);
    } catch (error) {
      console.error('Failed to fetch user stats:', error);
    }
  };

  const handleFullscreenChange = () => {
    setIsFullscreen(!!document.fullscreenElement);
  };

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationOpen = (event) => {
    setNotificationAnchor(event.currentTarget);
    markNotificationsAsRead();
  };

  const handleNotificationClose = () => {
    setNotificationAnchor(null);
  };

  const markNotificationsAsRead = async () => {
    try {
      await axios.patch('/api/notifications/read-all');
      dispatch({ type: 'notifications/markAllRead' });
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark notifications as read:', error);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    // Add to search history
    const newHistory = [searchQuery, ...searchHistory.filter(h => h !== searchQuery)].slice(0, 10);
    setSearchHistory(newHistory);
    localStorage.setItem('searchHistory', JSON.stringify(newHistory));
    
    // Navigate to search results
    navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    setShowSearchSuggestions(false);
  };

  const handleSearchChange = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    if (query.length > 2) {
      // Fetch search suggestions
      try {
        const response = await axios.get(`/api/search/suggestions?q=${query}`);
        setSearchSuggestions(response.data);
        setShowSearchSuggestions(true);
      } catch (error) {
        console.error('Failed to fetch suggestions:', error);
      }
    } else {
      setShowSearchSuggestions(false);
    }
  };

  const handleVoiceSearch = () => {
    if (!('webkitSpeechRecognition' in window)) {
      toast.error('Voice search is not supported in your browser');
      return;
    }
    
    const recognition = new window.webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    
    recognition.onstart = () => {
      setIsRecording(true);
      toast.info('Listening...');
    };
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setSearchQuery(transcript);
      handleSearch({ preventDefault: () => {} });
    };
    
    recognition.onerror = () => {
      setIsRecording(false);
      toast.error('Voice search failed');
    };
    
    recognition.onend = () => {
      setIsRecording(false);
    };
    
    recognition.start();
  };

  const handleThemeToggle = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    dispatch({ type: 'settings/setTheme', payload: newTheme });
    localStorage.setItem('theme', newTheme);
  };

  const handleFullscreenToggle = () => {
    if (!isFullscreen) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  const handleLogout = () => {
    dispatch({ type: 'auth/logout' });
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const handleQuickAction = (action) => {
    switch (action) {
      case 'upload':
        navigate('/upload');
        break;
      case 'stream':
        navigate('/live');
        break;
      case 'quiz':
        navigate('/quiz/create');
        break;
      default:
        break;
    }
    setQuickActions(null);
  };

  const clearSearchHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('searchHistory');
    toast.success('Search history cleared');
  };

  const profileMenuItems = [
    {
      icon: <Person />,
      label: 'My Profile',
      onClick: () => navigate('/profile')
    },
    {
      icon: <Dashboard />,
      label: 'Dashboard',
      onClick: () => navigate('/dashboard')
    },
    {
      icon: <VideoLibrary />,
      label: 'My Videos',
      onClick: () => navigate('/my-videos')
    },
    {
      icon: <Quiz />,
      label: 'My Quizzes',
      onClick: () => navigate('/my-quizzes')
    },
    {
      icon: <Payment />,
      label: 'Subscription',
      onClick: () => navigate('/subscription')
    },
    {
      icon: <Settings />,
      label: 'Settings',
      onClick: () => navigate('/settings')
    },
    {
      icon: <Security />,
      label: 'Security',
      onClick: () => navigate('/security')
    },
    {
      icon: <Help />,
      label: 'Help & Support',
      onClick: () => navigate('/help')
    },
    {
      icon: <Feedback />,
      label: 'Send Feedback',
      onClick: () => navigate('/feedback')
    }
  ];

  return (
    <AppBar 
      position="fixed" 
      className={`app-header ${theme}`}
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 1,
        transition: 'all 0.3s ease',
        backdropFilter: 'blur(10px)',
        backgroundColor: theme === 'dark' 
          ? 'rgba(18, 18, 18, 0.9)' 
          : 'rgba(255, 255, 255, 0.9)'
      }}
    >
      <Toolbar className="header-toolbar">
        {/* Menu Toggle */}
        <IconButton
          color="inherit"
          aria-label="open drawer"
          edge="start"
          onClick={onDrawerToggle}
          className="menu-toggle"
        >
          <MenuIcon />
        </IconButton>

        {/* Logo */}
        <Box className="header-logo" onClick={() => navigate('/')}>
          <School className="logo-icon" />
          <Typography variant="h6" noWrap className="logo-text">
            StudyBuzz
          </Typography>
        </Box>

        {/* Search Bar */}
        <Search className="search-container">
          <SearchIconWrapper>
            <SearchIcon />
          </SearchIconWrapper>
          <form onSubmit={handleSearch}>
            <StyledInputBase
              placeholder="Search courses, videos, topics..."
              inputProps={{ 'aria-label': 'search' }}
              value={searchQuery}
              onChange={handleSearchChange}
              onFocus={() => setShowSearchSuggestions(true)}
              ref={searchRef}
            />
          </form>
          
          {/* Voice Search */}
          <IconButton 
            className="voice-search-btn"
            onClick={handleVoiceSearch}
            size="small"
          >
            {isRecording ? <Mic color="error" /> : <MicOff />}
          </IconButton>
          
          {/* Clear Search */}
          {searchQuery && (
            <IconButton 
              className="clear-search-btn"
              onClick={() => {
                setSearchQuery('');
                setShowSearchSuggestions(false);
              }}
              size="small"
            >
              <Clear />
            </IconButton>
          )}
          
          {/* Search Suggestions */}
          <AnimatePresence>
            {showSearchSuggestions && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="search-suggestions"
              >
                {searchSuggestions.length > 0 && (
                  <List>
                    {searchSuggestions.map((suggestion, index) => (
                      <ListItem
                        button
                        key={index}
                        onClick={() => {
                          setSearchQuery(suggestion.text);
                          handleSearch({ preventDefault: () => {} });
                        }}
                      >
                        <ListItemIcon>
                          <SearchIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary={suggestion.text} />
                      </ListItem>
                    ))}
                  </List>
                )}
                
                {searchHistory.length > 0 && (
                  <>
                    <Divider />
                    <Box className="search-history">
                      <Typography variant="caption" className="history-title">
                        Recent Searches
                        <Button size="small" onClick={clearSearchHistory}>
                          Clear
                        </Button>
                      </Typography>
                      <List dense>
                        {searchHistory.slice(0, 5).map((item, index) => (
                          <ListItem
                            button
                            key={index}
                            onClick={() => {
                              setSearchQuery(item);
                              handleSearch({ preventDefault: () => {} });
                            }}
                          >
                            <ListItemIcon>
                              <History fontSize="small" />
                            </ListItemIcon>
                            <ListItemText primary={item} />
                          </ListItem>
                        ))}
                      </List>
                    </Box>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </Search>

        <Box sx={{ flexGrow: 1 }} />

        {/* Right Side Actions */}
        <Box className="header-actions">
          {/* Quick Actions */}
          <Tooltip title="Quick Actions">
            <IconButton
              color="inherit"
              onClick={(e) => setQuickActions(e.currentTarget)}
            >
              <Speed />
            </IconButton>
          </Tooltip>
          
          {/* Upload Button */}
          <Tooltip title="Upload">
            <IconButton
              color="inherit"
              onClick={() => navigate('/upload')}
              className="upload-btn"
            >
              <Upload />
            </IconButton>
          </Tooltip>
          
          {/* Cast/Stream */}
          <Tooltip title="Cast to Device">
            <IconButton
              color="inherit"
              onClick={() => setIsStreaming(!isStreaming)}
              className={isStreaming ? 'streaming' : ''}
            >
              <Cast />
            </IconButton>
          </Tooltip>
          
          {/* Fullscreen Toggle */}
          <Tooltip title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}>
            <IconButton
              color="inherit"
              onClick={handleFullscreenToggle}
            >
              {isFullscreen ? <FullscreenExit /> : <Fullscreen />}
            </IconButton>
          </Tooltip>
          
          {/* Theme Toggle */}
          <Tooltip title="Toggle Theme">
            <IconButton
              color="inherit"
              onClick={handleThemeToggle}
            >
              {theme === 'dark' ? <LightMode /> : <DarkMode />}
            </IconButton>
          </Tooltip>
          
          {/* Notifications */}
          <Tooltip title="Notifications">
            <IconButton
              color="inherit"
              onClick={handleNotificationOpen}
            >
              <Badge badgeContent={unreadCount} color="error">
                <Notifications />
              </Badge>
            </IconButton>
          </Tooltip>
          
          {/* User Profile */}
          <Box className="user-section">
            <Chip
              avatar={
                <Avatar 
                  src={user?.avatar} 
                  alt={user?.name}
                  sx={{ width: 32, height: 32 }}
                >
                  {user?.name?.charAt(0)}
                </Avatar>
              }
              label={
                <Box className="user-info">
                  <Typography variant="caption" className="user-name">
                    {user?.name}
                  </Typography>
                  <Box className="user-stats">
                    <Chip 
                      size="small" 
                      label={`Level ${userStats.level}`}
                      className="level-chip"
                    />
                    <Typography variant="caption" className="points">
                      {userStats.points} pts
                    </Typography>
                  </Box>
                </Box>
              }
              onClick={handleProfileMenuOpen}
              onDelete={handleProfileMenuOpen}
              deleteIcon={<ArrowDropDown />}
              className="user-chip"
            />
            
            {/* Streak Indicator */}
            {userStats.streak > 0 && (
              <Tooltip title={`${userStats.streak} day streak!`}>
                <Box className="streak-indicator">
                  <EmojiEvents className="streak-icon" />
                  <Typography variant="caption">{userStats.streak}</Typography>
                </Box>
              </Tooltip>
            )}
          </Box>
        </Box>
      </Toolbar>

      {/* Progress Bar */}
      {location.pathname.includes('/course/') && (
        <LinearProgress 
          variant="determinate" 
          value={userStats.progress} 
          className="course-progress"
        />
      )}

      {/* Profile Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        className="profile-menu"
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <Box className="profile-menu-header">
          <Avatar
            src={user?.avatar}
            alt={user?.name}
            sx={{ width: 60, height: 60 }}
          >
            {user?.name?.charAt(0)}
          </Avatar>
          <Box className="profile-info">
            <Typography variant="h6">{user?.name}</Typography>
            <Typography variant="body2" color="textSecondary">
              {user?.email}
            </Typography>
            <Chip 
              size="small" 
              label={user?.isPremium ? 'Premium' : 'Free'}
              color={user?.isPremium ? 'primary' : 'default'}
              className="subscription-chip"
            />
          </Box>
        </Box>
        
        <Divider />
        
        {profileMenuItems.map((item, index) => (
          <MenuItem
            key={index}
            onClick={() => {
              item.onClick();
              handleMenuClose();
            }}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText>{item.label}</ListItemText>
          </MenuItem>
        ))}
        
        <Divider />
        
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <Logout />
          </ListItemIcon>
          <ListItemText>Logout</ListItemText>
        </MenuItem>
      </Menu>

      {/* Notifications Popover */}
      <Popover
        open={Boolean(notificationAnchor)}
        anchorEl={notificationAnchor}
        onClose={handleNotificationClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        className="notifications-popover"
      >
        <Card className="notifications-card">
          <CardContent>
            <Box className="notifications-header">
              <Typography variant="h6">Notifications</Typography>
              <Button size="small" onClick={() => navigate('/notifications')}>
                View All
              </Button>
            </Box>
            
            <List className="notifications-list">
              {notifications.slice(0, 5).map((notification) => (
                <ListItem
                  key={notification.id}
                  button
                  onClick={() => {
                    navigate(notification.link);
                    handleNotificationClose();
                  }}
                  className={!notification.isRead ? 'unread' : ''}
                >
                  <ListItemAvatar>
                    <Avatar src={notification.avatar}>
                      {notification.icon || <Notifications />}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={notification.title}
                    secondary={
                      <>
                        <Typography variant="body2">
                          {notification.message}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {notification.time}
                        </Typography>
                      </>
                    }
                  />
                </ListItem>
              ))}
            </List>
            
            {notifications.length === 0 && (
              <Box className="no-notifications">
                <Typography variant="body2" color="textSecondary">
                  No new notifications
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </Popover>

      {/* Quick Actions Menu */}
      <Menu
        anchorEl={quickActions}
        open={Boolean(quickActions)}
        onClose={() => setQuickActions(null)}
        className="quick-actions-menu"
      >
        <MenuItem onClick={() => handleQuickAction('upload')}>
          <ListItemIcon><Upload /></ListItemIcon>
          <ListItemText>Upload Video</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleQuickAction('stream')}>
          <ListItemIcon><CameraAlt /></ListItemIcon>
          <ListItemText>Go Live</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleQuickAction('quiz')}>
          <ListItemIcon><Quiz /></ListItemIcon>
          <ListItemText>Create Quiz</ListItemText>
        </MenuItem>
      </Menu>
    </AppBar>
  );
};

export default Header;