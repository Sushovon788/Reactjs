import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Typography,
  Box,
  Button,
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Avatar,
  AvatarGroup,
  LinearProgress,
  Rating,
  Skeleton,
  Tabs,
  Tab,
  Badge,
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  Pagination,
  Alert,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  Paper,
  ToggleButton,
  ToggleButtonGroup,
  Fab,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Collapse,
  FormControlLabel,
  Switch,
  Checkbox
} from '@mui/material';
import {
  Quiz as QuizIcon,
  Search,
  FilterList,
  Sort,
  Add,
  PlayArrow,
  Timer,
  QuestionAnswer,
  Star,
  StarBorder,
  BookmarkBorder,
  Bookmark,
  Share,
  MoreVert,
  TrendingUp,
  EmojiEvents,
  School,
  Category,
  Difficulty,
  AccessTime,
  CheckCircle,
  Cancel,
  Info,
  Edit,
  Delete,
  ContentCopy,
  Download,
  Upload,
  Leaderboard,
  Groups,
  Person,
  Lock,
  LockOpen,
  AutoAwesome,
  Psychology,
  Science,
  Code,
  Calculate,
  Language,
  History,
  Public,
  Brush,
  MusicNote,
  SportsSoccer,
  RestartAlt,
  Analytics,
  Assignment,
  AssignmentTurnedIn,
  ViewModule,
  ViewList,
  NewReleases,
  Whatshot,
  LocalFireDepartment
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import CountUp from 'react-countup';
import confetti from 'canvas-confetti';
import axios from 'axios';
import toast from 'react-hot-toast';
import QuizPlayer from './QuizPlayer';
import './Quiz.css';

const categoryIcons = {
  programming: <Code />,
  science: <Science />,
  mathematics: <Calculate />,
  language: <Language />,
  history: <History />,
  geography: <Public />,
  arts: <Brush />,
  music: <MusicNote />,
  sports: <SportsSoccer />,
  general: <Psychology />
};

const difficultyColors = {
  easy: '#4CAF50',
  medium: '#FF9800',
  hard: '#F44336',
  expert: '#9C27B0'
};

const QuizList = () => {
  const navigate = useNavigate();
  const user = useSelector(state => state.auth?.user);
  
  const [quizzes, setQuizzes] = useState([]);
  const [filteredQuizzes, setFilteredQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [filterDuration, setFilterDuration] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [viewMode, setViewMode] = useState('grid');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [showQuizPlayer, setShowQuizPlayer] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [bookmarkedQuizzes, setBookmarkedQuizzes] = useState([]);
  const [userStats, setUserStats] = useState({
    totalAttempted: 0,
    totalCompleted: 0,
    averageScore: 0,
    streak: 0,
    badges: []
  });
  const [categories, setCategories] = useState([]);
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [speedDialOpen, setSpeedDialOpen] = useState(false);
  
  const quizzesPerPage = 12;

  useEffect(() => {
    fetchQuizzes();
    fetchUserStats();
    fetchCategories();
    loadBookmarks();
  }, [selectedTab, page]);

  useEffect(() => {
    filterAndSortQuizzes();
  }, [searchQuery, filterCategory, filterDifficulty, filterDuration, sortBy, quizzes]);

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      let endpoint = '/api/quizzes';
      
      if (selectedTab === 1) {
        endpoint = '/api/quizzes/trending';
      } else if (selectedTab === 2) {
        endpoint = '/api/quizzes/my-quizzes';
      } else if (selectedTab === 3) {
        endpoint = '/api/quizzes/completed';
      } else if (selectedTab === 4) {
        endpoint = '/api/quizzes/bookmarked';
      }
      
      const response = await axios.get(endpoint, {
        params: {
          page,
          limit: quizzesPerPage
        }
      });
      
      setQuizzes(response.data.data);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
      toast.error('Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserStats = async () => {
    try {
      const response = await axios.get('/api/quizzes/user-stats');
      setUserStats(response.data.data);
    } catch (error) {
      console.error('Error fetching user stats:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/quizzes/categories');
      setCategories(response.data.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const loadBookmarks = () => {
    const saved = JSON.parse(localStorage.getItem('bookmarkedQuizzes') || '[]');
    setBookmarkedQuizzes(saved);
  };

  const filterAndSortQuizzes = () => {
    let filtered = [...quizzes];
    
    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(quiz =>
        quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        quiz.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        quiz.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    // Category filter
    if (filterCategory !== 'all') {
      filtered = filtered.filter(quiz => quiz.category === filterCategory);
    }
    
    // Difficulty filter
    if (filterDifficulty !== 'all') {
      filtered = filtered.filter(quiz => quiz.difficulty === filterDifficulty);
    }
    
    // Duration filter
    if (filterDuration !== 'all') {
      switch (filterDuration) {
        case 'short':
          filtered = filtered.filter(quiz => quiz.duration <= 10);
          break;
        case 'medium':
          filtered = filtered.filter(quiz => quiz.duration > 10 && quiz.duration <= 30);
          break;
        case 'long':
          filtered = filtered.filter(quiz => quiz.duration > 30);
          break;
        default:
          break;
      }
    }
    
    // Sorting
    switch (sortBy) {
      case 'popular':
        filtered.sort((a, b) => b.attempts - a.attempts);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'difficulty':
        const difficultyOrder = { easy: 1, medium: 2, hard: 3, expert: 4 };
        filtered.sort((a, b) => difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty]);
        break;
      default:
        break;
    }
    
    setFilteredQuizzes(filtered);
  };

  const handleStartQuiz = (quiz) => {
    if (quiz.isPremium && !user?.isPremium) {
      toast.error('This quiz requires a premium subscription');
      navigate('/premium');
      return;
    }
    
    setSelectedQuiz(quiz);
    setShowQuizPlayer(true);
  };

  const handleQuizComplete = async (score, timeSpent) => {
    try {
      await axios.post(`/api/quizzes/${selectedQuiz._id}/complete`, {
        score,
        timeSpent
      });
      
      // Celebrate high scores
      if (score >= 80) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
        toast.success('Excellent work! 🎉');
      } else if (score >= 60) {
        toast.success('Good job! Keep practicing!');
      }
      
      fetchQuizzes();
      fetchUserStats();
      setShowQuizPlayer(false);
    } catch (error) {
      console.error('Error saving quiz result:', error);
    }
  };

  const toggleBookmark = async (quizId) => {
    try {
      const isBookmarked = bookmarkedQuizzes.includes(quizId);
      
      if (isBookmarked) {
        const updated = bookmarkedQuizzes.filter(id => id !== quizId);
        setBookmarkedQuizzes(updated);
        localStorage.setItem('bookmarkedQuizzes', JSON.stringify(updated));
      } else {
        const updated = [...bookmarkedQuizzes, quizId];
        setBookmarkedQuizzes(updated);
        localStorage.setItem('bookmarkedQuizzes', JSON.stringify(updated));
      }
      
      await axios.post(`/api/quizzes/${quizId}/bookmark`);
      toast.success(isBookmarked ? 'Bookmark removed' : 'Quiz bookmarked');
    } catch (error) {
      console.error('Error toggling bookmark:', error);
    }
  };

  const handleShare = (quiz) => {
    const url = `${window.location.origin}/quiz/${quiz._id}`;
    navigator.clipboard.writeText(url);
    toast.success('Quiz link copied to clipboard!');
  };

  const handleDuplicate = async (quiz) => {
    try {
      const response = await axios.post(`/api/quizzes/${quiz._id}/duplicate`);
      toast.success('Quiz duplicated successfully');
      fetchQuizzes();
    } catch (error) {
      toast.error('Failed to duplicate quiz');
    }
  };

  const handleDelete = async (quizId) => {
    if (window.confirm('Are you sure you want to delete this quiz?')) {
      try {
        await axios.delete(`/api/quizzes/${quizId}`);
        toast.success('Quiz deleted successfully');
        fetchQuizzes();
      } catch (error) {
        toast.error('Failed to delete quiz');
      }
    }
  };

  const fetchLeaderboard = async (quizId) => {
    try {
      const response = await axios.get(`/api/quizzes/${quizId}/leaderboard`);
      setLeaderboardData(response.data.data);
      setShowLeaderboard(true);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    }
  };

  const speedDialActions = [
    { icon: <Add />, name: 'Create Quiz', action: () => setShowCreateDialog(true) },
    { icon: <Upload />, name: 'Import Quiz', action: () => {} },
    { icon: <Groups />, name: 'Create Challenge', action: () => {} },
    { icon: <Assignment />, name: 'My Drafts', action: () => navigate('/quizzes/drafts') }
  ];

  const renderQuizCard = (quiz) => {
    const isBookmarked = bookmarkedQuizzes.includes(quiz._id);
    const completionRate = quiz.userAttempt ? (quiz.userAttempt.score / quiz.totalQuestions) * 100 : 0;
    const icon = categoryIcons[quiz.category] || <QuizIcon />;
    const difficultyColor = difficultyColors[quiz.difficulty] || '#666';
    
    return (
      <Grid item xs={12} sm={6} md={4} lg={3} key={quiz._id}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -5 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="quiz-card">
            {quiz.isNew && (
              <Chip
                label="NEW"
                size="small"
                className="new-badge"
                icon={<NewReleases />}
              />
            )}
            
            {quiz.isTrending && (
              <Chip
                label="TRENDING"
                size="small"
                className="trending-badge"
                icon={<Whatshot />}
                color="error"
              />
            )}
            
            <CardMedia
              component="div"
              className="quiz-thumbnail"
              style={{ 
                background: `linear-gradient(135deg, ${difficultyColor}DD, ${difficultyColor}88)` 
              }}
            >
              <Box className="quiz-thumbnail-content">
                {icon}
                <Typography variant="h4" className="question-count">
                  {quiz.totalQuestions}
                </Typography>
                <Typography variant="caption">Questions</Typography>
              </Box>
              
              {quiz.userAttempt && (
                <Box className="completion-overlay">
                  <CircularProgress
                    variant="determinate"
                    value={completionRate}
                    size={60}
                    thickness={4}
                    className="completion-progress"
                  />
                  <Typography variant="caption" className="completion-text">
                    {Math.round(completionRate)}%
                  </Typography>
                </Box>
              )}
            </CardMedia>
            
            <CardContent>
              <Box className="quiz-header">
                <Typography variant="h6" className="quiz-title">
                  {quiz.title}
                </Typography>
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAnchorEl(e.currentTarget);
                    setSelectedQuiz(quiz);
                  }}
                >
                  <MoreVert />
                </IconButton>
              </Box>
              
              {quiz.description && (
                <Typography variant="body2" color="textSecondary" className="quiz-description">
                  {quiz.description}
                </Typography>
              )}
              
              <Box className="quiz-meta">
                <Chip
                  label={quiz.category}
                  size="small"
                  className="category-chip"
                  icon={icon}
                />
                <Chip
                  label={quiz.difficulty}
                  size="small"
                  className="difficulty-chip"
                  style={{ backgroundColor: `${difficultyColor}20`, color: difficultyColor }}
                />
              </Box>
              
              <Box className="quiz-stats">
                <Box className="stat-item">
                  <Timer fontSize="small" />
                  <Typography variant="caption">{quiz.duration} min</Typography>
                </Box>
                <Box className="stat-item">
                  <Groups fontSize="small" />
                  <Typography variant="caption">{quiz.attempts} attempts</Typography>
                </Box>
                <Box className="stat-item">
                  <Rating
                    value={quiz.rating || 0}
                    readOnly
                    size="small"
                    precision={0.5}
                  />
                  <Typography variant="caption">({quiz.ratingCount || 0})</Typography>
                </Box>
              </Box>
              
              {quiz.tags && quiz.tags.length > 0 && (
                <Box className="quiz-tags">
                  {quiz.tags.slice(0, 3).map((tag, index) => (
                    <Chip
                      key={index}
                      label={tag}
                      size="small"
                      variant="outlined"
                      className="tag-chip"
                    />
                  ))}
                </Box>
              )}
              
              {quiz.userAttempt && (
                <Box className="attempt-info">
                  <Typography variant="caption" color="textSecondary">
                    Last attempt: {new Date(quiz.userAttempt.attemptedAt).toLocaleDateString()}
                  </Typography>
                  <Typography variant="caption" color="primary">
                    Best Score: {quiz.userAttempt.bestScore}%
                  </Typography>
                </Box>
              )}
            </CardContent>
            
            <CardActions className="quiz-actions">
              <Button
                size="small"
                variant="contained"
                startIcon={quiz.userAttempt ? <RestartAlt /> : <PlayArrow />}
                onClick={() => handleStartQuiz(quiz)}
                fullWidth
              >
                {quiz.userAttempt ? 'Retake' : 'Start'} Quiz
              </Button>
              <IconButton
                size="small"
                onClick={() => toggleBookmark(quiz._id)}
              >
                {isBookmarked ? <Bookmark color="primary" /> : <BookmarkBorder />}
              </IconButton>
            </CardActions>
          </Card>
        </motion.div>
      </Grid>
    );
  };

  const renderListView = () => (
    <List className="quiz-list-view">
      {filteredQuizzes.map((quiz) => {
        const isBookmarked = bookmarkedQuizzes.includes(quiz._id);
        const icon = categoryIcons[quiz.category] || <QuizIcon />;
        const difficultyColor = difficultyColors[quiz.difficulty] || '#666';
        
        return (
          <React.Fragment key={quiz._id}>
            <ListItem className="quiz-list-item">
              <ListItemAvatar>
                <Avatar style={{ backgroundColor: difficultyColor }}>
                  {icon}
                </Avatar>
              </ListItemAvatar>
              
              <ListItemText
                primary={
                  <Box className="list-item-header">
                    <Typography variant="subtitle1">{quiz.title}</Typography>
                    <Box className="list-item-badges">
                      {quiz.isNew && <Chip label="NEW" size="small" />}
                      {quiz.isTrending && <Chip label="TRENDING" size="small" color="error" />}
                      {quiz.isPremium && <Chip label="PREMIUM" size="small" color="secondary" />}
                    </Box>
                  </Box>
                }
                secondary={
                  <Box className="list-item-details">
                    <Typography variant="body2" color="textSecondary">
                      {quiz.description}
                    </Typography>
                    <Box className="list-item-meta">
                      <Chip label={quiz.category} size="small" />
                      <Chip label={quiz.difficulty} size="small" />
                      <Typography variant="caption">
                        {quiz.totalQuestions} questions • {quiz.duration} min
                      </Typography>
                      <Rating value={quiz.rating || 0} readOnly size="small" />
                    </Box>
                  </Box>
                }
              />
              
              <ListItemSecondaryAction>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<PlayArrow />}
                  onClick={() => handleStartQuiz(quiz)}
                  sx={{ mr: 1 }}
                >
                  Start
                </Button>
                <IconButton onClick={() => toggleBookmark(quiz._id)}>
                  {isBookmarked ? <Bookmark color="primary" /> : <BookmarkBorder />}
                </IconButton>
                <IconButton onClick={() => handleShare(quiz)}>
                  <Share />
                </IconButton>
              </ListItemSecondaryAction>
            </ListItem>
            <Divider />
          </React.Fragment>
        );
      })}
    </List>
  );

  return (
    <Container maxWidth="xl" className="quiz-list-container">
      {/* Header */}
      <Box className="quiz-header-section">
        <Box className="header-content">
          <Typography variant="h3" className="page-title">
            Quiz Center
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Test your knowledge and track your progress
          </Typography>
        </Box>
        
        <Box className="user-stats-summary">
          <Paper className="stat-card">
            <EmojiEvents className="stat-icon" />
            <Box>
              <Typography variant="h4">
                <CountUp end={userStats.totalCompleted} duration={2} />
              </Typography>
              <Typography variant="caption">Completed</Typography>
            </Box>
          </Paper>
          
          <Paper className="stat-card">
            <TrendingUp className="stat-icon" />
            <Box>
              <Typography variant="h4">
                <CountUp end={userStats.averageScore} duration={2} suffix="%" />
              </Typography>
              <Typography variant="caption">Avg Score</Typography>
            </Box>
          </Paper>
          
          <Paper className="stat-card">
            <LocalFireDepartment className="stat-icon" />
            <Box>
              <Typography variant="h4">
                <CountUp end={userStats.streak} duration={2} />
              </Typography>
              <Typography variant="caption">Day Streak</Typography>
            </Box>
          </Paper>
          
          <Paper className="stat-card">
            <Star className="stat-icon" />
            <Box>
              <Typography variant="h4">
                <CountUp end={userStats.badges.length} duration={2} />
              </Typography>
              <Typography variant="caption">Badges</Typography>
            </Box>
          </Paper>
        </Box>
      </Box>

      {/* Filters */}
      <Paper className="filters-section">
        <Box className="filters-row">
          <TextField
            placeholder="Search quizzes..."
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
          
          <FormControl size="small" className="filter-select">
            <InputLabel>Category</InputLabel>
            <Select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              label="Category"
            >
              <MenuItem value="all">All Categories</MenuItem>
              {categories.map(cat => (
                <MenuItem key={cat.id} value={cat.id}>
                  {cat.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <FormControl size="small" className="filter-select">
            <InputLabel>Difficulty</InputLabel>
            <Select
              value={filterDifficulty}
              onChange={(e) => setFilterDifficulty(e.target.value)}
              label="Difficulty"
            >
              <MenuItem value="all">All Levels</MenuItem>
              <MenuItem value="easy">Easy</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="hard">Hard</MenuItem>
              <MenuItem value="expert">Expert</MenuItem>
            </Select>
          </FormControl>
          
          <FormControl size="small" className="filter-select">
            <InputLabel>Duration</InputLabel>
            <Select
              value={filterDuration}
              onChange={(e) => setFilterDuration(e.target.value)}
              label="Duration"
            >
              <MenuItem value="all">Any Duration</MenuItem>
              <MenuItem value="short">Short (≤10 min)</MenuItem>
              <MenuItem value="medium">Medium (10-30 min)</MenuItem>
              <MenuItem value="long">Long ({'>'}30 min)</MenuItem>
            </Select>
          </FormControl>
          
          <FormControl size="small" className="filter-select">
            <InputLabel>Sort By</InputLabel>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              label="Sort By"
            >
              <MenuItem value="popular">Most Popular</MenuItem>
              <MenuItem value="rating">Highest Rated</MenuItem>
              <MenuItem value="newest">Newest First</MenuItem>
              <MenuItem value="difficulty">Difficulty</MenuItem>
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
      </Paper>

      {/* Tabs */}
      <Tabs
        value={selectedTab}
        onChange={(e, value) => setSelectedTab(value)}
        className="quiz-tabs"
        variant="scrollable"
        scrollButtons="auto"
      >
        <Tab label="All Quizzes" icon={<QuizIcon />} />
        <Tab label="Trending" icon={<TrendingUp />} />
        <Tab label="My Quizzes" icon={<Person />} />
        <Tab label="Completed" icon={<CheckCircle />} />
        <Tab label="Bookmarked" icon={<Bookmark />} />
      </Tabs>

      {/* Content */}
      {loading ? (
        <Grid container spacing={3} sx={{ mt: 2 }}>
          {[...Array(8)].map((_, index) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
              <Card>
                <Skeleton variant="rectangular" height={140} />
                <CardContent>
                  <Skeleton variant="text" />
                  <Skeleton variant="text" width="60%" />
                  <Skeleton variant="rectangular" height={60} sx={{ mt: 2 }} />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : filteredQuizzes.length > 0 ? (
        <>
          {viewMode === 'grid' ? (
            <Grid container spacing={3} sx={{ mt: 2 }}>
              {filteredQuizzes.map(renderQuizCard)}
            </Grid>
          ) : (
            renderListView()
          )}
          
          <Box className="pagination-container">
            <Pagination
              count={totalPages}
              page={page}
              onChange={(e, value) => setPage(value)}
              color="primary"
              size="large"
            />
          </Box>
        </>
      ) : (
        <Box className="empty-state">
          <QuizIcon fontSize="large" color="disabled" />
          <Typography variant="h6">No quizzes found</Typography>
          <Typography variant="body2" color="textSecondary">
            Try adjusting your filters or search query
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setShowCreateDialog(true)}
            sx={{ mt: 2 }}
          >
            Create Your First Quiz
          </Button>
        </Box>
      )}

      {/* Speed Dial */}
      <SpeedDial
        ariaLabel="Quiz actions"
        className="speed-dial"
        icon={<SpeedDialIcon />}
        onClose={() => setSpeedDialOpen(false)}
        onOpen={() => setSpeedDialOpen(true)}
        open={speedDialOpen}
      >
        {speedDialActions.map((action) => (
          <SpeedDialAction
            key={action.name}
            icon={action.icon}
            tooltipTitle={action.name}
            onClick={action.action}
          />
        ))}
      </SpeedDial>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem onClick={() => {
          navigate(`/quiz/${selectedQuiz?._id}/edit`);
          setAnchorEl(null);
        }}>
          <Edit fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={() => {
          handleDuplicate(selectedQuiz);
          setAnchorEl(null);
        }}>
          <ContentCopy fontSize="small" sx={{ mr: 1 }} />
          Duplicate
        </MenuItem>
        <MenuItem onClick={() => {
          handleShare(selectedQuiz);
          setAnchorEl(null);
        }}>
          <Share fontSize="small" sx={{ mr: 1 }} />
          Share
        </MenuItem>
        <MenuItem onClick={() => {
          fetchLeaderboard(selectedQuiz?._id);
          setAnchorEl(null);
        }}>
          <Leaderboard fontSize="small" sx={{ mr: 1 }} />
          Leaderboard
        </MenuItem>
        <MenuItem onClick={() => {
          navigate(`/quiz/${selectedQuiz?._id}/analytics`);
          setAnchorEl(null);
        }}>
          <Analytics fontSize="small" sx={{ mr: 1 }} />
          Analytics
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => {
          handleDelete(selectedQuiz?._id);
          setAnchorEl(null);
        }} sx={{ color: 'error.main' }}>
          <Delete fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Quiz Player Dialog */}
      {showQuizPlayer && selectedQuiz && (
        <QuizPlayer
          quiz={selectedQuiz}
          onClose={() => setShowQuizPlayer(false)}
          onComplete={handleQuizComplete}
        />
      )}

      {/* Leaderboard Dialog */}
      <Dialog
        open={showLeaderboard}
        onClose={() => setShowLeaderboard(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box className="dialog-header">
            <Typography variant="h6">Leaderboard</Typography>
            <IconButton onClick={() => setShowLeaderboard(false)}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <List>
            {leaderboardData.map((entry, index) => (
              <ListItem key={entry.userId} className="leaderboard-item">
                <ListItemAvatar>
                  <Avatar className={`rank-avatar rank-${index + 1}`}>
                    {index + 1}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={entry.userName}
                  secondary={`Score: ${entry.score}% • Time: ${entry.timeSpent}s`}
                />
                {index < 3 && (
                  <EmojiEvents
                    className={`trophy trophy-${index + 1}`}
                  />
                )}
              </ListItem>
            ))}
          </List>
        </DialogContent>
      </Dialog>
    </Container>
  );
};

export default QuizList;