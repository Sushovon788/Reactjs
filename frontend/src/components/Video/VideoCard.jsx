import React, { useState, useRef, useEffect } from 'react';
import {
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Box,
  IconButton,
  Avatar,
  Chip,
  Menu,
  MenuItem,
  Tooltip,
  LinearProgress,
  Badge,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  Checkbox,
  FormControlLabel
} from '@mui/material';
import {
  PlayArrow,
  MoreVert,
  ThumbUp,
  ThumbUpOutlined,
  WatchLater,
  PlaylistAdd,
  Share,
  Download,
  Bookmark,
  BookmarkBorder,
  Visibility,
  Schedule,
  CheckCircle,
  Lock,
  Verified,
  Flag,
  NotInterested,
  QueuePlayNext,
  Delete,
  Edit,
  Analytics,
  Comment,
  FiberManualRecord
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import axios from 'axios';
import toast from 'react-hot-toast';
import 'react-lazy-load-image-component/src/effects/blur.css';
import './Video.css';

const VideoCard = ({ 
  video, 
  horizontal = false, 
  showChannel = true,
  showProgress = true,
  onDelete,
  onEdit,
  isOwner = false,
  autoPlay = false
}) => {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const [liked, setLiked] = useState(video.isLiked || false);
  const [bookmarked, setBookmarked] = useState(video.isBookmarked || false);
  const [likeCount, setLikeCount] = useState(video.likes || 0);
  const [isHovered, setIsHovered] = useState(false);
  const [showPlaylistDialog, setShowPlaylistDialog] = useState(false);
  const [playlists, setPlaylists] = useState([]);
  const [selectedPlaylists, setSelectedPlaylists] = useState([]);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const videoPreviewRef = useRef(null);
  const hoverTimeoutRef = useRef(null);

  useEffect(() => {
    if (isHovered && autoPlay) {
      hoverTimeoutRef.current = setTimeout(() => {
        setPreviewPlaying(true);
      }, 1000);
    } else {
      setPreviewPlaying(false);
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    }

    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, [isHovered, autoPlay]);

  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatViews = (views) => {
    if (views >= 1000000) {
      return `${(views / 1000000).toFixed(1)}M`;
    } else if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}K`;
    }
    return views;
  };

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + ' years ago';
    
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + ' months ago';
    
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + ' days ago';
    
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + ' hours ago';
    
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + ' minutes ago';
    
    return Math.floor(seconds) + ' seconds ago';
  };

  const handleVideoClick = () => {
    navigate(`/video/${video._id}`);
  };

  const handleChannelClick = (e) => {
    e.stopPropagation();
    navigate(`/channel/${video.channel?._id || video.uploadedBy?._id}`);
  };

  const handleLike = async (e) => {
    e.stopPropagation();
    try {
      const response = await axios.post(`/api/videos/${video._id}/like`);
      setLiked(response.data.isLiked);
      setLikeCount(response.data.likes);
      toast.success(response.data.isLiked ? 'Added to liked videos' : 'Removed from liked videos');
    } catch (error) {
      toast.error('Failed to update like status');
    }
  };

  const handleBookmark = async (e) => {
    e.stopPropagation();
    try {
      await axios.post(`/api/videos/${video._id}/bookmark`);
      setBookmarked(!bookmarked);
      toast.success(bookmarked ? 'Removed from bookmarks' : 'Added to bookmarks');
    } catch (error) {
      toast.error('Failed to update bookmark');
    }
  };

  const handleWatchLater = async (e) => {
    e.stopPropagation();
    try {
      await axios.post(`/api/videos/${video._id}/watch-later`);
      toast.success('Added to Watch Later');
      handleMenuClose();
    } catch (error) {
      toast.error('Failed to add to Watch Later');
    }
  };

  const handleAddToPlaylist = async (e) => {
    e.stopPropagation();
    try {
      const response = await axios.get('/api/playlists/my-playlists');
      setPlaylists(response.data.data);
      setShowPlaylistDialog(true);
      handleMenuClose();
    } catch (error) {
      toast.error('Failed to load playlists');
    }
  };

  const handleSaveToPlaylists = async () => {
    try {
      await Promise.all(
        selectedPlaylists.map(playlistId =>
          axios.post(`/api/playlists/${playlistId}/videos/${video._id}`)
        )
      );
      toast.success('Added to playlists');
      setShowPlaylistDialog(false);
      setSelectedPlaylists([]);
    } catch (error) {
      toast.error('Failed to add to playlists');
    }
  };

  const handleShare = async (e) => {
    e.stopPropagation();
    const url = `${window.location.origin}/video/${video._id}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: video.title,
          text: video.description,
          url: url
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard!');
    }
    handleMenuClose();
  };

  const handleDownload = async (e) => {
    e.stopPropagation();
    try {
      const response = await axios.get(`/api/videos/${video._id}/download-url`);
      window.open(response.data.url, '_blank');
      handleMenuClose();
    } catch (error) {
      toast.error('Download not available');
    }
  };

  const handleReport = (e) => {
    e.stopPropagation();
    toast.info('Report feature coming soon');
    handleMenuClose();
  };

  const handleNotInterested = async (e) => {
    e.stopPropagation();
    try {
      await axios.post(`/api/videos/${video._id}/not-interested`);
      toast.success('We\'ll show you fewer videos like this');
      handleMenuClose();
    } catch (error) {
      toast.error('Failed to update preferences');
    }
  };

  const handleMenuOpen = (e) => {
    e.stopPropagation();
    setAnchorEl(e.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const togglePlaylistSelection = (playlistId) => {
    setSelectedPlaylists(prev =>
      prev.includes(playlistId)
        ? prev.filter(id => id !== playlistId)
        : [...prev, playlistId]
    );
  };

  if (horizontal) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="video-card-horizontal"
        onClick={handleVideoClick}
      >
        <Box className="horizontal-thumbnail-wrapper">
          <LazyLoadImage
            src={video.thumbnail || video.thumbnailUrl}
            alt={video.title}
            effect="blur"
            className="horizontal-thumbnail"
          />
          <Box className="video-duration">{formatDuration(video.duration)}</Box>
          {video.isPremium && (
            <Chip
              icon={<Lock />}
              label="Premium"
              size="small"
              className="premium-badge"
            />
          )}
          {showProgress && video.progress > 0 && (
            <LinearProgress
              variant="determinate"
              value={video.progress}
              className="video-progress-bar"
            />
          )}
        </Box>

        <Box className="horizontal-content">
          <Box className="horizontal-header">
            <Typography variant="subtitle1" className="horizontal-title">
              {video.title}
            </Typography>
            <IconButton size="small" onClick={handleMenuOpen}>
              <MoreVert />
            </IconButton>
          </Box>

          {showChannel && (
            <Box className="channel-info-horizontal" onClick={handleChannelClick}>
              <Typography variant="caption" color="textSecondary">
                {video.channel?.name || video.uploadedBy?.name}
              </Typography>
              {video.channel?.isVerified && (
                <Verified fontSize="small" className="verified-badge" />
              )}
            </Box>
          )}

          <Box className="video-meta-horizontal">
            <Typography variant="caption" color="textSecondary">
              {formatViews(video.views)} views • {getTimeAgo(video.createdAt)}
            </Typography>
          </Box>

          {video.description && (
            <Typography variant="caption" className="horizontal-description">
              {video.description.substring(0, 100)}...
            </Typography>
          )}
        </Box>
      </motion.div>
    );
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ y: -5 }}
        transition={{ duration: 0.2 }}
        className="video-card-wrapper"
      >
        <Card 
          className="video-card"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <Box className="video-thumbnail-container" onClick={handleVideoClick}>
            <LazyLoadImage
              src={video.thumbnail || video.thumbnailUrl}
              alt={video.title}
              effect="blur"
              className="video-thumbnail"
            />
            
            {previewPlaying && video.previewUrl && (
              <video
                ref={videoPreviewRef}
                src={video.previewUrl}
                autoPlay
                muted
                loop
                className="video-preview"
              />
            )}

            <Box className="video-overlay">
              <Box className="overlay-top">
                {video.isPremium && (
                  <Chip
                    icon={<Lock />}
                    label="Premium"
                    size="small"
                    className="premium-badge"
                  />
                )}
                {video.isNew && (
                  <Chip
                    label="NEW"
                    size="small"
                    className="new-badge"
                    color="error"
                  />
                )}
                {video.isLive && (
                  <Chip
                    icon={<FiberManualRecord className="live-indicator" />}
                    label="LIVE"
                    size="small"
                    className="live-badge"
                    color="error"
                  />
                )}
              </Box>

              <Box className="overlay-bottom">
                <Box className="video-duration">{formatDuration(video.duration)}</Box>
              </Box>

              {isHovered && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover-actions"
                >
                  <Tooltip title="Play">
                    <IconButton className="play-button" onClick={handleVideoClick}>
                      <PlayArrow />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Watch Later">
                    <IconButton className="action-button" onClick={handleWatchLater}>
                      <WatchLater />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Add to Playlist">
                    <IconButton className="action-button" onClick={handleAddToPlaylist}>
                      <PlaylistAdd />
                    </IconButton>
                  </Tooltip>
                </motion.div>
              )}
            </Box>

            {showProgress && video.progress > 0 && (
              <LinearProgress
                variant="determinate"
                value={video.progress}
                className="video-progress-bar"
              />
            )}
          </Box>

          <CardContent className="video-content">
            {showChannel && (
              <Box className="channel-info" onClick={handleChannelClick}>
                <Avatar 
                  src={video.channel?.avatar || video.uploadedBy?.avatar}
                  className="channel-avatar"
                >
                  {(video.channel?.name || video.uploadedBy?.name)?.charAt(0)}
                </Avatar>
                <Box className="video-details">
                  <Tooltip title={video.title}>
                    <Typography variant="subtitle1" className="video-title">
                      {video.title}
                    </Typography>
                  </Tooltip>
                  
                  <Box className="channel-name-box">
                    <Typography variant="caption" className="channel-name">
                      {video.channel?.name || video.uploadedBy?.name}
                    </Typography>
                    {video.channel?.isVerified && (
                      <CheckCircle fontSize="small" className="verified-icon" />
                    )}
                  </Box>

                  <Box className="video-stats">
                    <Typography variant="caption" color="textSecondary">
                      <Visibility fontSize="inherit" /> {formatViews(video.views)} views
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      • {getTimeAgo(video.createdAt)}
                    </Typography>
                  </Box>

                  {video.tags && video.tags.length > 0 && (
                    <Box className="video-tags">
                      {video.tags.slice(0, 2).map((tag, index) => (
                        <Chip
                          key={index}
                          label={tag}
                          size="small"
                          className="tag-chip"
                        />
                      ))}
                    </Box>
                  )}
                </Box>
                
                <IconButton 
                  size="small" 
                  onClick={handleMenuOpen}
                  className="menu-button"
                >
                  <MoreVert />
                </IconButton>
              </Box>
            )}
          </CardContent>

          <CardActions className="video-actions">
            <Tooltip title={liked ? "Unlike" : "Like"}>
              <IconButton size="small" onClick={handleLike} color={liked ? "primary" : "default"}>
                {liked ? <ThumbUp /> : <ThumbUpOutlined />}
              </IconButton>
            </Tooltip>
            <Typography variant="caption">{formatViews(likeCount)}</Typography>

            <Tooltip title="Comment">
              <IconButton size="small" onClick={handleVideoClick}>
                <Comment />
              </IconButton>
            </Tooltip>
            <Typography variant="caption">{video.commentCount || 0}</Typography>

            <Box sx={{ flex: 1 }} />

            <Tooltip title={bookmarked ? "Remove bookmark" : "Bookmark"}>
              <IconButton size="small" onClick={handleBookmark}>
                {bookmarked ? <Bookmark color="primary" /> : <BookmarkBorder />}
              </IconButton>
            </Tooltip>

            <Tooltip title="Share">
              <IconButton size="small" onClick={handleShare}>
                <Share />
              </IconButton>
            </Tooltip>
          </CardActions>
        </Card>
      </motion.div>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        className="video-context-menu"
      >
        <MenuItem onClick={handleAddToPlaylist}>
          <PlaylistAdd fontSize="small" sx={{ mr: 1 }} />
          Add to playlist
        </MenuItem>
        <MenuItem onClick={handleWatchLater}>
          <WatchLater fontSize="small" sx={{ mr: 1 }} />
          Save to Watch Later
        </MenuItem>
        <MenuItem onClick={handleShare}>
          <Share fontSize="small" sx={{ mr: 1 }} />
          Share
        </MenuItem>
        <MenuItem onClick={handleDownload}>
          <Download fontSize="small" sx={{ mr: 1 }} />
          Download
        </MenuItem>
        {isOwner && (
          <>
            <MenuItem onClick={(e) => { e.stopPropagation(); onEdit?.(); handleMenuClose(); }}>
              <Edit fontSize="small" sx={{ mr: 1 }} />
              Edit
            </MenuItem>
            <MenuItem onClick={(e) => { e.stopPropagation(); navigate(`/analytics/${video._id}`); handleMenuClose(); }}>
              <Analytics fontSize="small" sx={{ mr: 1 }} />
              Analytics
            </MenuItem>
            <MenuItem onClick={(e) => { e.stopPropagation(); onDelete?.(); handleMenuClose(); }} sx={{ color: 'error.main' }}>
              <Delete fontSize="small" sx={{ mr: 1 }} />
              Delete
            </MenuItem>
          </>
        )}
        {!isOwner && (
          <>
            <MenuItem onClick={handleNotInterested}>
              <NotInterested fontSize="small" sx={{ mr: 1 }} />
              Not interested
            </MenuItem>
            <MenuItem onClick={handleReport}>
              <Flag fontSize="small" sx={{ mr: 1 }} />
              Report
            </MenuItem>
          </>
        )}
      </Menu>

      {/* Playlist Dialog */}
      <Dialog
        open={showPlaylistDialog}
        onClose={() => setShowPlaylistDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Save to Playlist</DialogTitle>
        <DialogContent>
          <List>
            {playlists.map((playlist) => (
              <ListItem key={playlist._id} button onClick={() => togglePlaylistSelection(playlist._id)}>
                <Checkbox
                  checked={selectedPlaylists.includes(playlist._id)}
                  onChange={() => togglePlaylistSelection(playlist._id)}
                />
                <ListItemText
                  primary={playlist.name}
                  secondary={`${playlist.videos?.length || 0} videos`}
                />
              </ListItem>
            ))}
          </List>
          {playlists.length === 0 && (
            <Typography variant="body2" color="textSecondary" align="center">
              No playlists found. Create one first!
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowPlaylistDialog(false)}>Cancel</Button>
          <Button
            onClick={handleSaveToPlaylists}
            variant="contained"
            disabled={selectedPlaylists.length === 0}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default VideoCard;