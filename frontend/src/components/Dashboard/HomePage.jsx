import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Button,
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  Skeleton
} from '@mui/material';
import {
  Search,
  TrendingUp,
  WatchLater,
  Star,
  PlayArrow,
  BookmarkBorder,
  Share,
  FilterList
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import api from '../../services/api';
import VideoCard from '../Video/VideoCard';
import './Dashboard.css';

const HomePage = () => {
  const navigate = useNavigate();
  const [videos, setVideos] = useState([]);
  const [trendingVideos, setTrendingVideos] = useState([]);
  const [recentVideos, setRecentVideos] = useState([]);
  const [continueWatching, setContinueWatching] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      const [videosRes, trendingRes, recentRes, continueRes] = await Promise.all([
        api.get('/videos'),
        api.get('/videos?sortBy=views&limit=5'),
        api.get('/videos?sortBy=createdAt&limit=5'),
        api.get('/videos/continue-watching')
      ]);

      setVideos(videosRes.data.data);
      setTrendingVideos(trendingRes.data.data);
      setRecentVideos(recentRes.data.data);
      setContinueWatching(continueRes.data.data || []);
    } catch (error) {
      console.error('Error fetching home data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    try {
      const response = await api.get('/videos', {
        params: { search: searchQuery }
      });
      setVideos(response.data.data);
    } catch (error) {
      console.error('Search error:', error);
    }
  };

  const categories = [
    { id: 'all', name: 'All', icon: '🎯' },
    { id: 'programming', name: 'Programming', icon: '💻' },
    { id: 'mathematics', name: 'Mathematics', icon: '🔢' },
    { id: 'science', name: 'Science', icon: '🔬' },
    { id: 'languages', name: 'Languages', icon: '🗣️' },
    { id: 'business', name: 'Business', icon: '💼' }
  ];

  return (
    <Container maxWidth="xl" className="home-container">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Paper
          elevation={0}
          sx={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: 3,
            p: 4,
            mb: 4,
            color: 'white'
          }}
        >
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={8}>
              <Typography variant="h3" fontWeight="bold" gutterBottom>
                Welcome Back! 👋
              </Typography>
              <Typography variant="h6" sx={{ opacity: 0.9, mb: 3 }}>
                Continue your learning journey with StudyBuzz
              </Typography>
              <Box className="search-container" sx={{ maxWidth: 500 }}>
                <TextField
                  fullWidth
                  placeholder="Search for videos, topics, or instructors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  variant="outlined"
                  sx={{
                    backgroundColor: 'white',
                    borderRadius: 2,
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': {
                        border: 'none'
                      }
                    }
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={handleSearch}>
                          <FilterList />
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center' }}>
                <img
                  src="/images/hero-illustration.svg"
                  alt="Learning"
                  style={{ width: '100%', maxWidth: 300 }}
                />
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </motion.div>

      {/* Category Filters */}
      <Box className="filter-chips" sx={{ mb: 3 }}>
        {categories.map((category) => (
          <Chip
            key={category.id}
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <span>{category.icon}</span>
                <span>{category.name}</span>
              </Box>
            }
            onClick={() => setSelectedCategory(category.id)}
            color={selectedCategory === category.id ? 'primary' : 'default'}
            variant={selectedCategory === category.id ? 'filled' : 'outlined'}
            sx={{ fontSize: '0.9rem', padding: '20px 10px' }}
          />
        ))}
      </Box>

      {/* Continue Watching Section */}
      {continueWatching.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Box sx={{ mb: 4 }}>
            <Box className="flex-between" sx={{ mb: 2 }}>
              <Typography variant="h5" fontWeight="600">
                <WatchLater sx={{ mr: 1, verticalAlign: 'middle' }} />
                Continue Watching
              </Typography>
              <Button color="primary">View All</Button>
            </Box>
            <Grid container spacing={3}>
              {continueWatching.map((video) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={video._id}>
                  <VideoCard video={video} showProgress />
                </Grid>
              ))}
            </Grid>
          </Box>
        </motion.div>
      )}

      {/* Trending Videos */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <Box sx={{ mb: 4 }}>
          <Box className="flex-between" sx={{ mb: 2 }}>
            <Typography variant="h5" fontWeight="600">
              <TrendingUp sx={{ mr: 1, verticalAlign: 'middle' }} />
              Trending Now
            </Typography>
            <Button color="primary">View All</Button>
          </Box>
          
          {loading ? (
            <Grid container spacing={3}>
              {[1, 2, 3, 4].map((item) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={item}>
                  <Skeleton variant="rectangular" height={200} />
                  <Skeleton variant="text" sx={{ mt: 1 }} />
                  <Skeleton variant="text" width="60%" />
                </Grid>
              ))}
            </Grid>
          ) : (
            <Grid container spacing={3}>
              {trendingVideos.map((video) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={video._id}>
                  <VideoCard video={video} />
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      </motion.div>

      {/* Recent Videos */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <Box sx={{ mb: 4 }}>
          <Box className="flex-between" sx={{ mb: 2 }}>
            <Typography variant="h5" fontWeight="600">
              <Star sx={{ mr: 1, verticalAlign: 'middle' }} />
              Recently Added
            </Typography>
            <Button color="primary">View All</Button>
          </Box>
          
          <Grid container spacing={3}>
            {recentVideos.map((video) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={video._id}>
                <VideoCard video={video} />
              </Grid>
            ))}
          </Grid>
        </Box>
      </motion.div>

      {/* All Videos */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <Box>
          <Typography variant="h5" fontWeight="600" sx={{ mb: 2 }}>
            All Videos
          </Typography>
          
          <Grid container spacing={3}>
            {videos.map((video) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={video._id}>
                <VideoCard video={video} />
              </Grid>
            ))}
          </Grid>
        </Box>
      </motion.div>
    </Container>
  );
};

export default HomePage;