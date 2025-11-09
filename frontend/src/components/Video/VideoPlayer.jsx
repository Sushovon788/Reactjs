import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactPlayer from 'react-player';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  IconButton,
  Button,
  Chip,
  Avatar,
  Divider,
  List,
  Tab,
  Tabs,
  LinearProgress,
  Stack,
  Dialog,
  Slider, 
  DialogTitle,
  DialogContent,
  Menu,      // <-- ADD THIS
  MenuItem 
} from '@mui/material';
import {
  ThumbUp,
  ThumbDown,
  Share,
  PlaylistAdd,
  Download,
  Pause,
  PlayArrow,
  Speed,
  Close as CloseIcon,
  Fullscreen,
  PictureInPicture,
  VolumeUp,
  VolumeOff,
  VolumeDown,
  Quiz,
  Description,
  Comment as CommentIcon
} from '@mui/icons-material';
import Comments from './Comments';
import VideoCard from './VideoCard';
import QuizPlayer from '../Quiz/QuizPlayer';
import api from '../../services/api';
import toast from 'react-hot-toast';
import './Video.css';

const VideoPlayer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const playerRef = useRef(null);
  const progressContainerRef = useRef(null);
  
  const [video, setVideo] = useState(null);
  const [relatedVideos, setRelatedVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quality, setQuality] = useState('auto');
  const [showSettings, setShowSettings] = useState(false);

  const [speedMenuAnchor, setSpeedMenuAnchor] = useState(null);
 // <-- CORRECT: All dependencies are listed // <-- The array is incomplete;

  const fetchVideoData = useCallback(async () => {
    try {
      const response = await api.get(`/videos/${id}`);
      setVideo(response.data.data);
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (user?.id && response.data.data.likes.includes(user.id)) {
        setLiked(true);
      }
    } catch (error) {
      toast.error('Video not found or failed to load.');
      navigate('/404');
    }
  }, [id, navigate]);

  const fetchRelatedData = useCallback(async () => {
    try {
      const response = await api.get(`/videos/${id}/recommendations`);
      setRelatedVideos(response.data.data);
    } catch (error) {
      console.error('Failed to fetch related videos:', error);
    }
  }, [id]);;
  useEffect(() => {
    const loadAllData = async () => {
      setLoading(true);
      await Promise.all([fetchVideoData(), fetchRelatedData()]);
      setLoading(false);
    };
    loadAllData();
  }, [id, fetchVideoData, fetchRelatedData]);
  const handleProgress = (state) => {
    setProgress(state.played * 100);
  }; 
  const handleSeek = (e) => {
    if (playerRef.current && progressContainerRef.current) {
      const rect = progressContainerRef.current.getBoundingClientRect();
      const clickPosition = e.clientX - rect.left;
      const seekFraction = clickPosition / rect.width;
      playerRef.current.seekTo(seekFraction, 'fraction');
    }
  };

  const handleLike = async () => {
    try {
      const response = await api.post(`/videos/${id}/like`);
      setLiked(response.data.isLiked);
      setDisliked(false);
      setVideo(prev => ({
        ...prev,
        likes: response.data.isLiked 
          ? [...prev.likes, 'currentUser']
          : prev.likes.filter(l => l !== 'currentUser')
      }));
    } catch (error) {
      console.error('Error liking video:', error);
    }
  };

  
 
  const handleTabChange = (event, newValue) => {
    if (newValue === 1 && video?.quiz) {
      setShowQuiz(true);
    } else {
      setTabValue(newValue);
    }
  };

  

  const handlePlaybackRateChange = (rate) => {
    setPlaybackRate(rate);
  };

  const handleDownload = () => {
    // Implement download functionality
    window.open(video.videoUrl, '_blank');
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    // Show toast notification
  };

  const formatTime = (seconds) => {
    const date = new Date(seconds * 1000);
    const hh = date.getUTCHours();
    const mm = date.getUTCMinutes();
    const ss = date.getUTCSeconds().toString().padStart(2, '0');
    if (hh) {
      return `${hh}:${mm.toString().padStart(2, '0')}:${ss}`;
    }
    return `${mm}:${ss}`;
  };

  if (loading) {
    return <LinearProgress />;
  }

  return (
    <Container maxWidth="xl" className="video-player-container">
      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <Paper elevation={3} className="video-wrapper">
            <Box className="player-container">
              <ReactPlayer
                ref={playerRef}
                url={video?.videoUrl}
                playing={playing}
                volume={volume}
                playbackRate={playbackRate}
                onProgress={handleProgress}
                onDuration={setDuration}
                onEnded={() => setPlaying(false)}
                width="100%"
                height="100%"
                controls={false}
                config={{
                  youtube: {
                    playerVars: { 
                      showinfo: 1,
                      modestbranding: 1
                    }
                  }
                }}
              />
            </Box>

            <Box className="video-controls">
              <Box ref={progressContainerRef} onClick={handleSeek} sx={{ cursor: 'pointer', padding: '5px 0' }}>
                <LinearProgress variant="determinate" value={progress} className="progress-bar" />
              </Box>
              <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2} sx={{ p: 1 }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <IconButton onClick={() => setPlaying(!playing)}>{playing ? <Pause /> : <PlayArrow />}</IconButton>
                  <IconButton onClick={() => setVolume(v => v > 0 ? 0 : 0.8)}>{volume === 0 ? <VolumeOff /> : volume > 0.5 ? <VolumeUp /> : <VolumeDown />}</IconButton>
                  <Slider aria-label="Volume" value={volume * 100} onChange={(e, newValue) => setVolume(newValue / 100)} sx={{ width: 100, ml: 1 }} />
                  <Typography variant="caption" sx={{ minWidth: 90 }}>{formatTime(duration * (progress / 100))} / {formatTime(duration)}</Typography>
                </Stack>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Button onClick={(e) => setSpeedMenuAnchor(e.currentTarget)} startIcon={<Speed />}>{playbackRate}x</Button>
                  <IconButton><PictureInPicture /></IconButton>
                  <IconButton><Fullscreen /></IconButton>
                </Stack>
              </Stack>
            </Box>


            <Box className="video-info">
              <Typography variant="h5" className="video-title">
                {video?.title}
              </Typography>
              
              <Box className="video-meta">
                <Box className="meta-left">
                  <Typography variant="body2" color="textSecondary">
                    {video?.views} views • {new Date(video?.createdAt).toLocaleDateString()}
                  </Typography>
                </Box>
                
                <Box className="action-buttons">
                  <Button
                    startIcon={<ThumbUp />}
                    onClick={handleLike}
                    className={liked ? 'active' : ''}
                  >
                    {video?.likes?.length || 0}
                  </Button>
                  <Button
                    startIcon={<ThumbDown />}
                    onClick={() => setDisliked(!disliked)}
                    className={disliked ? 'active' : ''}
                  >
                    {video?.dislikes?.length || 0}
                  </Button>
                  <Button startIcon={<Share />} onClick={handleShare}>
                    Share
                  </Button>
                  <Button startIcon={<PlaylistAdd />}>
                    Save
                  </Button>
                  <Button startIcon={<Download />} onClick={handleDownload}>
                    Download
                  </Button>
                </Box>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box className="uploader-info">
                <Avatar 
                  src={video?.uploadedBy?.avatar} 
                  sx={{ width: 48, height: 48 }}
                >
                  {video?.uploadedBy?.name?.charAt(0)}
                </Avatar>
                <Box sx={{ ml: 2, flex: 1 }}>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {video?.uploadedBy?.name}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {video?.uploadedBy?.subscribers || 0} subscribers
                  </Typography>
                </Box>
                <Button variant="contained" color="primary">
                  Subscribe
                </Button>
              </Box>

              <Box className="video-description" sx={{ mt: 2 }}>
                <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                  {video?.description}
                </Typography>
              
                <Box className="tags" sx={{ mt: 2 }}>
                  {video?.tags?.map((tag, index) => (
                    <Chip 
                      key={index} 
                      label={`#${tag}`} 
                      size="small" 
                      sx={{ mr: 1, mb: 1 }}
                      onClick={() => navigate(`/search?tag=${tag}`)}
                    />
                  ))}
                </Box>
              </Box>
            </Box>

            <Divider sx={{ my: 3 }} />

            <Box className="video-tabs">
              {/* FIX #4: Use handleTabChange in the onChange prop */}
              <Tabs value={tabValue} onChange={handleTabChange}>
                <Tab icon={<CommentIcon />} label={`Comments (${video.comments?.length || 0})`} />
                <Tab icon={<Quiz />} label="Quiz" disabled={!video.quiz} />
                <Tab icon={<Description />} label="Resources" disabled={!video.resources || video.resources.length === 0} />
              </Tabs>

              <Box className="tab-content">
                {tabValue === 0 && (
                  <Comments videoId={id} />
                )}
                {tabValue === 1 && (
                  video?.quiz ? (
                    <QuizPlayer quizId={video.quiz} />
                  ) : (
                    <Typography>No quiz available for this video</Typography>
                  )
                )}
                {tabValue === 2 && (
                  <List>
                    {video?.resources?.map((resource, index) => (
                      <Button
                        key={index}
                        href={resource.url}
                        target="_blank"
                        startIcon={<Download />}
                        sx={{ m: 1 }}
                      >
                        {resource.title}
                      </Button>
                    ))}
                  </List>
                )}
              </Box>
            </Box>
          </Paper>
        </Grid>
        <Menu
        anchorEl={speedMenuAnchor}
        open={Boolean(speedMenuAnchor)}
        onClose={() => setSpeedMenuAnchor(null)}
      >
        {[0.5, 0.75, 1, 1.25, 1.5, 2].map(rate => (
          <MenuItem key={rate} onClick={() => { setPlaybackRate(rate); setSpeedMenuAnchor(null); }}>
            {rate}x {rate === 1 && '(Normal)'}
          </MenuItem>
        ))}
      </Menu>

        <Grid item xs={12} lg={4}>
          <Paper elevation={3} className="related-videos">
            <Typography variant="h6" sx={{ p: 2 }}>
              Related Videos
            </Typography>
            <List>
              {relatedVideos.map((video) => (
                <VideoCard 
                  key={video._id} 
                  video={video} 
                  horizontal 
                />
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>
      <Dialog
        open={showQuiz}
        onClose={() => setShowQuiz(false)}
        fullWidth
        maxWidth="md"
        className="quiz-dialog"
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">Quiz: {video.quiz?.title}</Typography>
            <IconButton onClick={() => setShowQuiz(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          {video.quiz && <QuizPlayer quizId={video.quiz._id} onComplete={() => setShowQuiz(false)} />}
        </DialogContent>
       </Dialog>

      {/* Settings Dialog */}
      <Dialog open={showSettings} onClose={() => setShowSettings(false)}>
        <DialogTitle>Playback Settings</DialogTitle>
        <DialogContent>
          <Box sx={{ p: 2 }}>
            <Typography gutterBottom>Playback Speed</Typography>
            <Box>
              {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map(rate => (
                <Button
                  key={rate}
                  onClick={() => {
                    handlePlaybackRateChange(rate);
                    setShowSettings(false);
                  }}
                  variant={playbackRate === rate ? 'contained' : 'outlined'}
                  size="small"
                  sx={{ m: 0.5 }}
                >
                  {rate}x
                </Button>
              ))}
            </Box>
            
            <Typography gutterBottom sx={{ mt: 2 }}>Quality</Typography>
            <Box>
              {['auto', '1080p', '720p', '480p', '360p'].map(q => (
                <Button
                  key={q}
                  onClick={() => {
                    setQuality(q);
                    setShowSettings(false);
                  }}
                  variant={quality === q ? 'contained' : 'outlined'}
                  size="small"
                  sx={{ m: 0.5 }}
                >
                  {q}
                </Button>
              ))}
            </Box>
          </Box>
        </DialogContent>
      </Dialog>
    </Container>
  );
};

export default VideoPlayer;