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
  Chip,
  Button,
  IconButton,
  TextField,
  InputAdornment,
  Menu,
  MenuItem,
  Tabs,
  Tab,
  Badge,
  Tooltip,
  LinearProgress,
  Skeleton,
  Alert,
  Collapse,
  FormControl,
  Select,
  InputLabel,
  Paper,
  Breadcrumbs,
  Link
} from '@mui/material';
import {
  Search,
  FilterList,
  ViewModule,
  ViewList,
  School,
  Code,
  Science,
  Palette,
  Language,
  BusinessCenter,
  HealthAndSafety,
  Psychology,
  Engineering,
  MusicNote,
  SportsEsports,
  LocalLibrary,
  TrendingUp,
  Star,
  People,
  PlayCircle,
  ArrowForward,
  Bookmark,
  BookmarkBorder,
  ExpandMore,
  ExpandLess,
  NavigateNext,
  Home,
  NewReleases,
  Whatshot
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Dashboard.css';

const categoryIcons = {
  programming: <Code />,
  science: <Science />,
  arts: <Palette />,
  languages: <Language />,
  business: <BusinessCenter />,
  health: <HealthAndSafety />,
  personal: <Psychology />,
  engineering: <Engineering />,
  music: <MusicNote />,
  gaming: <SportsEsports />,
  literature: <LocalLibrary />
};

const Categories = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [selectedTab, setSelectedTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [expandedCategories, setExpandedCategories] = useState({});
  const [bookmarkedCategories, setBookmarkedCategories] = useState([]);
  const [trendingTopics, setTrendingTopics] = useState([]);
  const [featuredCourses, setFeaturedCourses] = useState([]);
  const [statistics, setStatistics] = useState({
    totalCategories: 0,
    totalCourses: 0,
    totalStudents: 0
  });

  useEffect(() => {
    fetchCategories();
    fetchTrendingTopics();
    fetchFeaturedCourses();
    loadBookmarks();
  }, []);

  useEffect(() => {
    filterAndSortCategories();
  }, [categories, searchQuery, sortBy, selectedTab]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/categories');
      const categoriesData = response.data.data;
      
      // Add mock data for demonstration
      const enrichedCategories = categoriesData.map(cat => ({
        ...cat,
        courseCount: Math.floor(Math.random() * 100) + 20,
        studentCount: Math.floor(Math.random() * 5000) + 1000,
        rating: (Math.random() * 2 + 3).toFixed(1),
        trending: Math.random() > 0.7,
        new: Math.random() > 0.8,
        difficulty: ['Beginner', 'Intermediate', 'Advanced'][Math.floor(Math.random() * 3)]
      }));
      
      setCategories(enrichedCategories);
      setStatistics({
        totalCategories: enrichedCategories.length,
        totalCourses: enrichedCategories.reduce((acc, cat) => acc + cat.courseCount, 0),
        totalStudents: enrichedCategories.reduce((acc, cat) => acc + cat.studentCount, 0)
      });
    } catch (error) {
      toast.error('Failed to load categories');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTrendingTopics = async () => {
    try {
      const response = await axios.get('/api/categories/trending');
      setTrendingTopics(response.data.data || [
        'Web Development', 'Machine Learning', 'Data Science', 
        'Digital Marketing', 'UI/UX Design', 'Blockchain'
      ]);
    } catch (error) {
      console.error('Failed to fetch trending topics:', error);
    }
  };

  const fetchFeaturedCourses = async () => {
    try {
      const response = await axios.get('/api/categories/featured');
      setFeaturedCourses(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch featured courses:', error);
    }
  };

  const loadBookmarks = () => {
    const saved = JSON.parse(localStorage.getItem('bookmarkedCategories') || '[]');
    setBookmarkedCategories(saved);
  };

  const filterAndSortCategories = () => {
    let filtered = [...categories];
    
    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(cat =>
        cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cat.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply tab filter
    switch (selectedTab) {
      case 1: // Trending
        filtered = filtered.filter(cat => cat.trending);
        break;
      case 2: // New
        filtered = filtered.filter(cat => cat.new);
        break;
      case 3: // Bookmarked
        filtered = filtered.filter(cat => 
          bookmarkedCategories.includes(cat._id)
        );
        break;
    }
    
    // Apply sorting
    switch (sortBy) {
      case 'popular':
        filtered.sort((a, b) => b.studentCount - a.studentCount);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'courses':
        filtered.sort((a, b) => b.courseCount - a.courseCount);
        break;
      case 'alphabetical':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }
    
    setFilteredCategories(filtered);
  };

  const toggleBookmark = (categoryId) => {
    const newBookmarks = bookmarkedCategories.includes(categoryId)
      ? bookmarkedCategories.filter(id => id !== categoryId)
      : [...bookmarkedCategories, categoryId];
    
    setBookmarkedCategories(newBookmarks);
    localStorage.setItem('bookmarkedCategories', JSON.stringify(newBookmarks));
    
    toast.success(
      bookmarkedCategories.includes(categoryId) 
        ? 'Removed from bookmarks' 
        : 'Added to bookmarks'
    );
  };

  const toggleExpanded = (categoryId) => {
    setExpandedCategories(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
    }));
  };

  const renderCategoryCard = (category) => {
    const isBookmarked = bookmarkedCategories.includes(category._id);
    const isExpanded = expandedCategories[category._id];
    const icon = categoryIcons[category.slug] || <School />;
    
    return (
      <motion.div
        key={category._id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        whileHover={{ y: -5 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="category-card">
          <Box className="category-header">
            <Box className="category-icon-wrapper" style={{ 
              background: `linear-gradient(135deg, ${category.color || '#667eea'} 0%, ${category.secondaryColor || '#764ba2'} 100%)`
            }}>
              {icon}
            </Box>
            
            <Box className="category-badges">
              {category.trending && (
                <Chip
                  icon={<Whatshot />}
                  label="Trending"
                  size="small"
                  color="error"
                  className="trending-badge"
                />
              )}
              {category.new && (
                <Chip
                  icon={<NewReleases />}
                  label="New"
                  size="small"
                  color="success"
                  className="new-badge"
                />
              )}
            </Box>
            
            <IconButton
              className="bookmark-btn"
              onClick={(e) => {
                e.stopPropagation();
                toggleBookmark(category._id);
              }}
            >
              {isBookmarked ? <Bookmark color="primary" /> : <BookmarkBorder />}
            </IconButton>
          </Box>
          
          <CardContent>
            <Typography variant="h6" className="category-name">
              {category.name}
            </Typography>
            
            <Typography 
              variant="body2" 
              color="textSecondary" 
              className="category-description"
            >
              {category.description}
            </Typography>
            
            <Box className="category-stats">
              <Chip
                icon={<PlayCircle />}
                label={`${category.courseCount} Courses`}
                size="small"
                variant="outlined"
              />
              <Chip
                icon={<People />}
                label={`${category.studentCount.toLocaleString()} Students`}
                size="small"
                variant="outlined"
              />
              <Chip
                icon={<Star />}
                label={category.rating}
                size="small"
                variant="outlined"
                color="primary"
              />
            </Box>
            
            <Collapse in={isExpanded}>
              <Box className="category-subcategories">
                <Typography variant="subtitle2" gutterBottom>
                  Popular Topics:
                </Typography>
                <Box className="topic-chips">
                  {category.subcategories?.slice(0, 5).map((sub, index) => (
                    <Chip
                      key={index}
                      label={sub}
                      size="small"
                      onClick={() => navigate(`/category/${category.slug}/${sub}`)}
                      className="topic-chip"
                    />
                  ))}
                </Box>
              </Box>
            </Collapse>
          </CardContent>
          
          <CardActions className="category-actions">
            <Button
              size="small"
              onClick={() => toggleExpanded(category._id)}
              startIcon={isExpanded ? <ExpandLess /> : <ExpandMore />}
            >
              {isExpanded ? 'Show Less' : 'Show More'}
            </Button>
            <Button
              size="small"
              color="primary"
              endIcon={<ArrowForward />}
              onClick={() => navigate(`/category/${category.slug}`)}
            >
              Explore
            </Button>
          </CardActions>
        </Card>
      </motion.div>
    );
  };

  return (
    <Container maxWidth="xl" className="categories-container">
      {/* Header */}
      <Box className="page-header">
        <Breadcrumbs separator={<NavigateNext />} className="breadcrumbs">
          <Link color="inherit" href="/dashboard" onClick={(e) => {
            e.preventDefault();
            navigate('/dashboard');
          }}>
            <Home fontSize="small" />
            Dashboard
          </Link>
          <Typography color="text.primary">Categories</Typography>
        </Breadcrumbs>
        
        <Typography variant="h4" className="page-title">
          Explore Categories
        </Typography>
        
        <Typography variant="body1" color="textSecondary" className="page-subtitle">
          Discover courses across {statistics.totalCategories} categories with {statistics.totalCourses.toLocaleString()} courses
        </Typography>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} className="stats-section">
        <Grid item xs={12} md={4}>
          <Paper className="stat-card gradient-1">
            <Typography variant="h4">{statistics.totalCategories}</Typography>
            <Typography variant="body2">Total Categories</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper className="stat-card gradient-2">
            <Typography variant="h4">{statistics.totalCourses.toLocaleString()}</Typography>
            <Typography variant="body2">Available Courses</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper className="stat-card gradient-3">
            <Typography variant="h4">{statistics.totalStudents.toLocaleString()}</Typography>
            <Typography variant="body2">Active Students</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Trending Topics */}
      <Paper className="trending-section">
        <Typography variant="h6" className="section-title">
          <TrendingUp /> Trending Topics
        </Typography>
        <Box className="trending-topics">
          {trendingTopics.map((topic, index) => (
            <Chip
              key={index}
              label={topic}
              onClick={() => navigate(`/search?q=${topic}`)}
              className="trending-topic-chip"
              color={index === 0 ? 'primary' : 'default'}
            />
          ))}
        </Box>
      </Paper>

      {/* Filters and Controls */}
      <Paper className="filters-section">
        <Tabs
          value={selectedTab}
          onChange={(e, value) => setSelectedTab(value)}
          className="category-tabs"
        >
          <Tab label="All Categories" />
          <Tab 
            label="Trending" 
            icon={<Badge badgeContent="Hot" color="error">
              <Whatshot />
            </Badge>}
            iconPosition="end"
          />
          <Tab label="New" icon={<NewReleases />} iconPosition="end" />
          <Tab 
            label="Bookmarked" 
            icon={<Badge badgeContent={bookmarkedCategories.length} color="primary">
              <Bookmark />
            </Badge>}
            iconPosition="end"
          />
        </Tabs>
        
        <Box className="filter-controls">
          <TextField
            placeholder="Search categories..."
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
              <MenuItem value="popular">Most Popular</MenuItem>
              <MenuItem value="rating">Highest Rated</MenuItem>
              <MenuItem value="courses">Most Courses</MenuItem>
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
      </Paper>

      {/* Categories Grid */}
      {loading ? (
        <Grid container spacing={3}>
          {[...Array(6)].map((_, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Skeleton variant="rectangular" height={300} />
            </Grid>
          ))}
        </Grid>
      ) : filteredCategories.length === 0 ? (
        <Alert severity="info" className="no-results">
          No categories found matching your criteria.
        </Alert>
      ) : (
        <Grid container spacing={3} className="categories-grid">
          <AnimatePresence>
            {filteredCategories.map((category) => (
              <Grid 
                item 
                xs={12} 
                sm={viewMode === 'list' ? 12 : 6} 
                md={viewMode === 'list' ? 12 : 4} 
                key={category._id}
              >
                {renderCategoryCard(category)}
              </Grid>
            ))}
          </AnimatePresence>
        </Grid>
      )}
    </Container>
  );
};

export default Categories;