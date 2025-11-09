import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Collapse,
  Divider,
  Box,
  Typography,
  Avatar,
  Chip,
  IconButton,
  Tooltip,
  Badge,
  Button,
  LinearProgress,
  Switch,
  FormControlLabel
} from '@mui/material';
import {
  Home,
  Category,
  PlaylistPlay,
  Favorite,
  History,
  VideoLibrary,
  Quiz,
  TrendingUp,
  School,
  Group,
  LiveTv,
  CloudDownload,
  Settings,
  Info,
  ContactMail,
  ExpandLess,
  ExpandMore,
  ChevronLeft,
  ChevronRight,
  Star,
  LocalFireDepartment,
  EmojiEvents,
  BookmarkBorder,
  Bookmark,
  Schedule,
  Assessment,
  Forum,
  Code,
  Science,
  Palette,
  Language,
  Psychology,
  Engineering,
  HealthAndSafety,
  BusinessCenter,
  Lock
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import './Common.css';

const drawerWidth = 280;
const miniDrawerWidth = 70;

const Sidebar = ({ open, onClose, variant = 'permanent' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector(state => state.auth?.user);
  const theme = useSelector(state => state.settings?.theme || 'light');
  
  const [expandedItems, setExpandedItems] = useState({});
  const [miniMode, setMiniMode] = useState(false);
  const [pinnedItems, setPinnedItems] = useState([]);
  const [recentlyVisited, setRecentlyVisited] = useState([]);
  const [courseProgress, setCourseProgress] = useState({});

  useEffect(() => {
    // Load pinned items
    const saved = JSON.parse(localStorage.getItem('pinnedSidebarItems') || '[]');
    setPinnedItems(saved);
    
    // Load recently visited
    const recent = JSON.parse(localStorage.getItem('recentlyVisited') || '[]');
    setRecentlyVisited(recent);
    
    // Load mini mode preference
    const savedMiniMode = localStorage.getItem('sidebarMiniMode') === 'true';
    setMiniMode(savedMiniMode);
  }, []);

  const handleNavigate = (path, label) => {
    navigate(path);
    
    // Update recently visited
    const recent = [
      { path, label, timestamp: Date.now() },
      ...recentlyVisited.filter(item => item.path !== path)
    ].slice(0, 5);
    
    setRecentlyVisited(recent);
    localStorage.setItem('recentlyVisited', JSON.stringify(recent));
    
    if (variant === 'temporary') {
      onClose();
    }
  };

  const toggleExpanded = (key) => {
    setExpandedItems(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const toggleMiniMode = () => {
    const newMode = !miniMode;
    setMiniMode(newMode);
    localStorage.setItem('sidebarMiniMode', newMode.toString());
  };

  const togglePinItem = (item) => {
    const isPinned = pinnedItems.some(p => p.path === item.path);
    let newPinned;
    
    if (isPinned) {
      newPinned = pinnedItems.filter(p => p.path !== item.path);
    } else {
      newPinned = [...pinnedItems, item];
    }
    
    setPinnedItems(newPinned);
    localStorage.setItem('pinnedSidebarItems', JSON.stringify(newPinned));
  };

  const menuCategories = [
    {
      title: 'Main',
      items: [
        { 
          icon: <Home />, 
          label: 'Home', 
          path: '/dashboard',
          badge: null
        },
        { 
          icon: <TrendingUp />, 
          label: 'Trending', 
          path: '/trending',
          badge: 'New'
        },
        { 
          icon: <LiveTv />, 
          label: 'Live Classes', 
          path: '/live',
          badge: '2 Live',
          badgeColor: 'error'
        }
      ]
    },
    {
      title: 'Categories',
      expandable: true,
      key: 'categories',
      items: [
        { 
          icon: <Code />, 
          label: 'Programming', 
          path: '/category/programming',
          subItems: [
            { label: 'Web Development', path: '/category/programming/web' },
            { label: 'Mobile Apps', path: '/category/programming/mobile' },
            { label: 'Data Science', path: '/category/programming/data-science' },
            { label: 'AI & ML', path: '/category/programming/ai-ml' }
          ]
        },
        { 
          icon: <Science />, 
          label: 'Science', 
          path: '/category/science',
          subItems: [
            { label: 'Physics', path: '/category/science/physics' },
            { label: 'Chemistry', path: '/category/science/chemistry' },
            { label: 'Biology', path: '/category/science/biology' },
            { label: 'Mathematics', path: '/category/science/math' }
          ]
        },
        { 
          icon: <Engineering />, 
          label: 'Engineering', 
          path: '/category/engineering'
        },
        { 
          icon: <BusinessCenter />, 
          label: 'Business', 
          path: '/category/business'
        },
        { 
          icon: <Palette />, 
          label: 'Arts & Design', 
          path: '/category/arts'
        },
        { 
          icon: <Language />, 
          label: 'Languages', 
          path: '/category/languages'
        },
        { 
          icon: <Psychology />, 
          label: 'Personal Development', 
          path: '/category/personal'
        },
        { 
          icon: <HealthAndSafety />, 
          label: 'Health & Fitness', 
          path: '/category/health'
        }
      ]
    },
    {
      title: 'Library',
      items: [
        { 
          icon: <PlaylistPlay />, 
          label: 'Playlists', 
          path: '/playlists',
          badge: '3'
        },
        { 
          icon: <Favorite />, 
          label: 'Liked Videos', 
          path: '/liked'
        },
        { 
          icon: <History />, 
          label: 'Watch History', 
          path: '/history'
        },
        { 
          icon: <Schedule />, 
          label: 'Watch Later', 
          path: '/watch-later'
        },
        { 
          icon: <CloudDownload />, 
          label: 'Downloads', 
          path: '/downloads',
          badge: user?.isPremium ? null : <Lock fontSize="small" />
        }
      ]
    },
    {
      title: 'Study Tools',
      items: [
        { 
          icon: <Quiz />, 
          label: 'Quizzes', 
          path: '/quizzes',
          badge: '5 New'
        },
        { 
          icon: <Assessment />, 
          label: 'Progress', 
          path: '/progress'
        },
        { 
          icon: <EmojiEvents />, 
          label: 'Achievements', 
          path: '/achievements',
          badge: '2'
        },
        { 
          icon: <Forum />, 
          label: 'Discussion Forum', 
          path: '/forum'
        },
        { 
          icon: <Group />, 
          label: 'Study Groups', 
          path: '/groups'
        }
      ]
    },
    {
      title: 'More',
      items: [
        { 
          icon: <Settings />, 
          label: 'Settings', 
          path: '/settings'
        },
        { 
          icon: <Info />, 
          label: 'About Us', 
          path: '/about'
        },
        { 
          icon: <ContactMail />, 
          label: 'Contact Us', 
          path: '/contact'
        }
      ]
    }
  ];

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const renderMenuItem = (item, depth = 0) => {
    const isPinned = pinnedItems.some(p => p.path === item.path);
    const hasSubItems = item.subItems && item.subItems.length > 0;
    const isExpanded = expandedItems[item.path];
    
    return (
      <React.Fragment key={item.path}>
        <ListItemButton
          className={`menu-item ${isActive(item.path) ? 'active' : ''} depth-${depth}`}
          onClick={() => {
            if (hasSubItems) {
              toggleExpanded(item.path);
            } else {
              handleNavigate(item.path, item.label);
            }
          }}
          sx={{ pl: depth * 2 + 2 }}
        >
          <ListItemIcon className="menu-icon">
            {item.badge && typeof item.badge === 'string' ? (
              <Badge badgeContent={item.badge} color={item.badgeColor || 'primary'}>
                {item.icon}
              </Badge>
            ) : (
              item.icon
            )}
          </ListItemIcon>
          
          {!miniMode && (
            <>
              <ListItemText 
                primary={item.label}
                className="menu-text"
              />
              
              {item.badge && typeof item.badge !== 'string' && item.badge}
              
              {hasSubItems && (isExpanded ? <ExpandLess /> : <ExpandMore />)}
              
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  togglePinItem(item);
                }}
                className="pin-button"
              >
                {isPinned ? <Bookmark fontSize="small" /> : <BookmarkBorder fontSize="small" />}
              </IconButton>
            </>
          )}
        </ListItemButton>
        
        {hasSubItems && !miniMode && (
          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {item.subItems.map(subItem => renderMenuItem(subItem, depth + 1))}
            </List>
          </Collapse>
        )}
      </React.Fragment>
    );
  };

  const sidebarContent = (
    <Box className={`sidebar-content ${theme} ${miniMode ? 'mini' : ''}`}>
      {/* Sidebar Header */}
      <Box className="sidebar-header">
        {!miniMode ? (
          <>
            <Box className="user-section">
              <Avatar
                src={user?.avatar}
                alt={user?.name}
                className="user-avatar"
              >
                {user?.name?.charAt(0)}
              </Avatar>
              <Box className="user-details">
                <Typography variant="subtitle1" className="user-name">
                  {user?.name}
                </Typography>
                <Chip
                  size="small"
                  label={user?.isPremium ? 'Premium' : 'Free Plan'}
                  color={user?.isPremium ? 'primary' : 'default'}
                  className="plan-chip"
                />
              </Box>
            </Box>
            
            {!user?.isPremium && (
              <Button
                variant="contained"
                size="small"
                fullWidth
                className="upgrade-btn"
                startIcon={<Star />}
                onClick={() => navigate('/premium')}
              >
                Upgrade to Premium
              </Button>
            )}
          </>
        ) : (
          <Avatar
            src={user?.avatar}
            alt={user?.name}
            className="user-avatar-mini"
            onClick={() => setMiniMode(false)}
          >
            {user?.name?.charAt(0)}
          </Avatar>
        )}
        
        <IconButton
          onClick={toggleMiniMode}
          className="toggle-mini-btn"
        >
          {miniMode ? <ChevronRight /> : <ChevronLeft />}
        </IconButton>
      </Box>

      <Divider />

      {/* Pinned Items */}
      {pinnedItems.length > 0 && !miniMode && (
        <>
          <Box className="sidebar-section">
            <Typography variant="caption" className="section-title">
              Pinned
            </Typography>
            <List>
              {pinnedItems.map(item => (
                <ListItemButton
                  key={item.path}
                  className={`menu-item pinned ${isActive(item.path) ? 'active' : ''}`}
                  onClick={() => handleNavigate(item.path, item.label)}
                >
                  <ListItemIcon className="menu-icon">
                    <Star fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={item.label} />
                </ListItemButton>
              ))}
            </List>
          </Box>
          <Divider />
        </>
      )}

      {/* Main Menu */}
      <Box className="sidebar-menu">
        {menuCategories.map((category, index) => (
          <Box key={index} className="menu-category">
            {!miniMode && category.title && (
              <Typography variant="caption" className="category-title">
                {category.title}
              </Typography>
            )}
            
            {category.expandable ? (
              <>
                <ListItemButton
                  onClick={() => toggleExpanded(category.key)}
                  className="category-header"
                >
                  <ListItemIcon>
                    <Category />
                  </ListItemIcon>
                  {!miniMode && (
                    <>
                      <ListItemText primary={category.title} />
                      {expandedItems[category.key] ? <ExpandLess /> : <ExpandMore />}
                    </>
                  )}
                </ListItemButton>
                <Collapse in={expandedItems[category.key] || miniMode === false}>
                  <List>
                    {category.items.map(item => renderMenuItem(item))}
                  </List>
                </Collapse>
              </>
            ) : (
              <List>
                {category.items.map(item => renderMenuItem(item))}
              </List>
            )}
          </Box>
        ))}
      </Box>

      {/* Recently Visited */}
      {recentlyVisited.length > 0 && !miniMode && (
        <>
          <Divider />
          <Box className="sidebar-section recent-section">
            <Typography variant="caption" className="section-title">
              Recently Visited
            </Typography>
            <List dense>
              {recentlyVisited.slice(0, 3).map((item, index) => (
                <ListItemButton
                  key={index}
                  className="recent-item"
                  onClick={() => navigate(item.path)}
                >
                  <ListItemIcon>
                    <History fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary={item.label}
                    secondary={new Date(item.timestamp).toLocaleDateString()}
                  />
                </ListItemButton>
              ))}
            </List>
          </Box>
        </>
      )}

      {/* Footer */}
      {!miniMode && (
        <Box className="sidebar-footer">
          <Typography variant="caption" color="textSecondary">
            © 2024 StudyBuzz
          </Typography>
          <Box className="footer-links">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </Box>
        </Box>
      )}
    </Box>
  );

  return variant === 'permanent' ? (
    <Drawer
      variant="permanent"
      open={open}
      className={`sidebar-drawer ${miniMode ? 'mini' : ''}`}
      sx={{
        width: miniMode ? miniDrawerWidth : drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: miniMode ? miniDrawerWidth : drawerWidth,
          boxSizing: 'border-box',
          transition: 'width 0.3s ease',
          overflowX: 'hidden'
        },
      }}
    >
      {sidebarContent}
    </Drawer>
  ) : (
    <Drawer
      variant="temporary"
      open={open}
      onClose={onClose}
      ModalProps={{
        keepMounted: true,
      }}
      className="sidebar-drawer-mobile"
      sx={{
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
        },
      }}
    >
      {sidebarContent}
    </Drawer>
  );
};

export default Sidebar;