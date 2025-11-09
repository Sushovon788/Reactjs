import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  Avatar,
  TextField,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Divider,
  Chip,
  Collapse,
  List,
  ListItem,
  CircularProgress,
  Tooltip,
  Select,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert
} from '@mui/material';
import {
  ThumbUp,
  ThumbUpOutlined,
  ThumbDown,
  ThumbDownOutlined,
  Reply,
  MoreVert,
  Send,
  EmojiEmotions,
  Edit,
  Delete,
  Flag,
  PushPin,
  Cancel,
  Check,
  Close,
  ExpandMore,
  ExpandLess,
  SortByAlpha,
  TrendingUp,
  Schedule
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import EmojiPicker from 'emoji-picker-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Video.css';

const Comments = ({ videoId, videoOwnerId, initialCommentCount = 0 }) => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState(null); // { commentId, username }
  const [replyText, setReplyText] = useState('');
  const [editingComment, setEditingComment] = useState(null); // { id, text }
  const [editText, setEditText] = useState('');
  const [sortBy, setSortBy] = useState('top');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [activeEmojiField, setActiveEmojiField] = useState('main'); // 'main' or reply commentId
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedComment, setSelectedComment] = useState(null);
  const [expandedReplies, setExpandedReplies] = useState({});
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isVideoOwner = user?.id === videoOwnerId;

  useEffect(() => {
    fetchComments();
  }, [videoId, sortBy]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/comments/video/${videoId}`, {
        params: { sortBy }
      });
      setComments(response.data.data);
    } catch (error) { toast.error('Failed to load comments'); }
    finally { setLoading(false); }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      const response = await axios.post(`/api/comments/video/${videoId}`, { text: newComment });
      setComments([response.data.data, ...comments]);
      setNewComment('');
      setShowEmojiPicker(false);
      toast.success('Comment added!');
    } catch (error) { toast.error('Failed to add comment'); }
  };

  const handleAddReply = async (commentId) => {
    if (!replyText.trim()) return;
    try {
      const response = await axios.post(`/api/comments/video/${videoId}`, { text: replyText, parentComment: commentId });
      const updatedComments = comments.map(c => 
        c._id === commentId ? { ...c, replies: [...(c.replies || []), response.data.data] } : c
      );
      setComments(updatedComments);
      setReplyText('');
      setReplyingTo(null);
      setShowEmojiPicker(false);
      toast.success('Reply added!');
    } catch (error) { toast.error('Failed to add reply'); }
  };
  
  const handleLikeDislike = async (commentId, action) => {
    try {
      const response = await axios.post(`/api/comments/${commentId}/${action}`);
      const updatedComments = comments.map(c => {
        if (c._id === commentId) return {...c, ...response.data};
        if (c.replies) {
          c.replies = c.replies.map(r => r._id === commentId ? {...r, ...response.data} : r);
        }
        return c;
      });
      setComments(updatedComments);
    } catch (error) { console.error('Error liking/disliking comment'); }
  };

  const handleDeleteComment = async (commentId) => {
    if(window.confirm('Are you sure you want to delete this comment?')) {
      try {
        await axios.delete(`/api/comments/${commentId}`);
        const updatedComments = comments.filter(c => c._id !== commentId).map(c => {
          if (c.replies) c.replies = c.replies.filter(r => r._id !== commentId);
          return c;
        });
        setComments(updatedComments);
        toast.success('Comment deleted');
      } catch (error) { toast.error('Failed to delete comment'); }
    }
  };

  const handlePinComment = async (commentId) => {
    try {
      await axios.post(`/api/comments/${commentId}/pin`);
      fetchComments(); // Re-fetch to show pinned comment at top
      toast.success('Comment pinned');
    } catch (error) { toast.error('Failed to pin comment'); }
  };
  
  const onEmojiClick = (emojiObject) => {
    if (activeEmojiField === 'main') {
      setNewComment(prev => prev + emojiObject.emoji);
    } else {
      setReplyText(prev => prev + emojiObject.emoji);
    }
  };

  const renderComment = (comment, isReply = false) => {
    const isEditing = editingComment?._id === comment._id;
    
    return (
      <Box key={comment._id} className={`comment-item ${isReply ? 'reply' : ''} ${comment.isPinned ? 'pinned' : ''}`}>
        <Avatar src={comment.user?.avatar} className="comment-avatar" />
        <Box className="comment-content">
          <Box className="comment-header">
            <Typography variant="subtitle2" className="comment-author">
              {comment.user?.name}
              {comment.user?._id === videoOwnerId && <Chip label="Author" size="small" className="author-chip" />}
            </Typography>
            <Typography variant="caption" color="textSecondary">
              {new Date(comment.createdAt).toLocaleDateString()}
              {comment.isEdited && ' (edited)'}
            </Typography>
          </Box>

          {isEditing ? (
            <Box className="edit-comment-form">
              <TextField fullWidth multiline value={editText} onChange={(e) => setEditText(e.target.value)} autoFocus />
              <Button size="small" onClick={() => setEditingComment(null)}>Cancel</Button>
              <Button size="small" variant="contained" onClick={() => {}}>Save</Button>
            </Box>
          ) : (
            <Typography variant="body2" className="comment-text">
              {comment.text}
            </Typography>
          )}

          <Box className="comment-actions">
            <IconButton size="small" onClick={() => handleLikeDislike(comment._id, 'like')}>
              <ThumbUpOutlined fontSize="inherit" />
            </IconButton>
            <Typography variant="caption">{comment.likes?.length || 0}</Typography>
            <IconButton size="small" onClick={() => handleLikeDislike(comment._id, 'dislike')}>
              <ThumbDownOutlined fontSize="inherit" />
            </IconButton>
            {!isReply && (
              <Button size="small" startIcon={<Reply />} onClick={() => setReplyingTo(comment._id)}>
                Reply
              </Button>
            )}
          </Box>

          {replyingTo === comment._id && (
            <Box className="reply-form">
              <TextField fullWidth multiline placeholder="Add a reply..." value={replyText} onChange={(e) => setReplyText(e.target.value)} />
              <Button onClick={() => handleAddReply(comment._id)}>Reply</Button>
              <Button onClick={() => setReplyingTo(null)}>Cancel</Button>
            </Box>
          )}
          
          {comment.replies && comment.replies.length > 0 && (
            <Button size="small" onClick={() => setExpandedReplies(prev => ({...prev, [comment._id]: !prev[comment._id]}))}>
              {expandedReplies[comment._id] ? 'Hide' : `View ${comment.replies.length} replies`}
            </Button>
          )}
          
          <Collapse in={expandedReplies[comment._id]}>
            <Box className="replies-section">
              {comment.replies?.map(reply => renderComment(reply, true))}
            </Box>
          </Collapse>
        </Box>
      </Box>
    );
  };

  return (
    <Paper className="comments-section">
      <Box className="comments-header">
        <Typography variant="h6">{initialCommentCount} Comments</Typography>
        <FormControl variant="standard" size="small">
          <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <MenuItem value="top">Top comments</MenuItem>
            <MenuItem value="newest">Newest first</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <Box className="comment-form">
        <Avatar src={user?.avatar} />
        <TextField
          fullWidth
          multiline
          placeholder="Add a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          onFocus={() => { setShowEmojiPicker(false); setActiveEmojiField('main'); }}
        />
        <IconButton onClick={() => { setActiveEmojiField('main'); setShowEmojiPicker(!showEmojiPicker); }}>
          <EmojiEmotions />
        </IconButton>
        <Button variant="contained" onClick={handleAddComment} disabled={!newComment.trim()}>
          Comment
        </Button>
      </Box>
      {showEmojiPicker && activeEmojiField === 'main' && (
        <Box className="emoji-picker-container">
          <EmojiPicker onEmojiClick={onEmojiClick} />
        </Box>
      )}

      {loading ? (
        <Box sx={{ p: 3 }}>
          <CircularProgress />
        </Box>
      ) : comments.length > 0 ? (
        <Box className="comments-list">
          {comments.map(comment => renderComment(comment))}
        </Box>
      ) : (
        <Typography sx={{ p: 3, textAlign: 'center' }} color="textSecondary">
          Be the first to comment.
        </Typography>
      )}
    </Paper>
  );
};

export default Comments;