import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  Grid,
  MenuItem,
  Chip,
  LinearProgress,
  Alert,
  Stepper,
  Step,
  StepLabel,
  FormControlLabel,
  Switch,
  IconButton,
} from '@mui/material';
import {
  CloudUpload,
  VideoCall,
  Image,
  Close,
} from '@mui/icons-material';
import api from '../../services/api';
import './Video.css';

const steps = ['Upload Files', 'Video Details', 'Review & Publish'];

const VideoUpload = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    tags: '',
    difficulty: 'beginner',
    isPremium: false,
    resources: []
  });
  
  const [files, setFiles] = useState({
    video: null,
    thumbnail: null
  });
  
  const [errors, setErrors] = useState({});
  const [categories, setCategories] = useState([]);

  React.useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const onDropVideo = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file && file.type.startsWith('video/')) {
      setFiles(prev => ({ ...prev, video: file }));
      
      // Create video element to get duration
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.onloadedmetadata = function() {
        window.URL.revokeObjectURL(video.src);
        const duration = video.duration;
        console.log('Video duration:', duration);
      };
      video.src = URL.createObjectURL(file);
    }
  }, []);

  const onDropThumbnail = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file && file.type.startsWith('image/')) {
      setFiles(prev => ({ ...prev, thumbnail: file }));
    }
  }, []);

  const {
    getRootProps: getVideoRootProps,
    getInputProps: getVideoInputProps,
    isDragActive: isVideoDragActive
  } = useDropzone({
    onDrop: onDropVideo,
    accept: {
      'video/*': ['.mp4', '.webm', '.ogg', '.mov']
    },
    maxFiles: 1
  });

  const {
    getRootProps: getThumbnailRootProps,
    getInputProps: getThumbnailInputProps,
    isDragActive: isThumbnailDragActive
  } = useDropzone({
    onDrop: onDropThumbnail,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif']
    },
    maxFiles: 1
  });

  const validateStep = () => {
    const newErrors = {};
    
    if (activeStep === 0) {
      if (!files.video) newErrors.video = 'Video file is required';
      if (!files.thumbnail) newErrors.thumbnail = 'Thumbnail is required';
    } else if (activeStep === 1) {
      if (!formData.title) newErrors.title = 'Title is required';
      if (!formData.description) newErrors.description = 'Description is required';
      if (!formData.category) newErrors.category = 'Category is required';
      if (!formData.tags) newErrors.tags = 'At least one tag is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) {
      setActiveStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;
    
    setLoading(true);
    
    const data = new FormData();
    data.append('video', files.video);
    data.append('thumbnail', files.thumbnail);
    
    Object.keys(formData).forEach(key => {
      if (key === 'resources') {
        data.append(key, JSON.stringify(formData[key]));
      } else {
        data.append(key, formData[key]);
      }
    });
    
    try {
      const response = await api.post('/videos/upload', data, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(progress);
        }
      });
      
      if (response.data.success) {
        navigate(`/video/${response.data.data._id}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      setErrors({ submit: error.response?.data?.message || 'Upload failed' });
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Video File
              </Typography>
              <Box
                {...getVideoRootProps()}
                className={`dropzone ${isVideoDragActive ? 'active' : ''} ${files.video ? 'has-file' : ''}`}
              >
                <input {...getVideoInputProps()} />
                {files.video ? (
                  <Box className="file-preview">
                    <VideoCall fontSize="large" />
                    <Typography>{files.video.name}</Typography>
                    <Typography variant="caption">
                      {(files.video.size / 1024 / 1024).toFixed(2)} MB
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFiles(prev => ({ ...prev, video: null }));
                      }}
                    >
                      <Close />
                    </IconButton>
                  </Box>
                ) : (
                  <Box className="dropzone-content">
                    <CloudUpload fontSize="large" />
                    <Typography>
                      {isVideoDragActive ? 'Drop video here' : 'Drag & drop video or click to browse'}
                    </Typography>
                    <Typography variant="caption">
                      Supported: MP4, WebM, OGG (Max 500MB)
                    </Typography>
                  </Box>
                )}
              </Box>
              {errors.video && (
                <Alert severity="error" sx={{ mt: 1 }}>{errors.video}</Alert>
              )}
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Thumbnail
              </Typography>
              <Box
                {...getThumbnailRootProps()}
                className={`dropzone ${isThumbnailDragActive ? 'active' : ''} ${files.thumbnail ? 'has-file' : ''}`}
              >
                <input {...getThumbnailInputProps()} />
                {files.thumbnail ? (
                  <Box className="file-preview">
                    <img 
                      src={URL.createObjectURL(files.thumbnail)} 
                      alt="Thumbnail preview"
                      style={{ maxWidth: '100%', maxHeight: '200px' }}
                    />
                    <Typography variant="caption">
                      {files.thumbnail.name}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFiles(prev => ({ ...prev, thumbnail: null }));
                      }}
                    >
                      <Close />
                    </IconButton>
                  </Box>
                ) : (
                  <Box className="dropzone-content">
                    <Image fontSize="large" />
                    <Typography>
                      {isThumbnailDragActive ? 'Drop image here' : 'Drag & drop thumbnail or click to browse'}
                    </Typography>
                    <Typography variant="caption">
                      Recommended: 1280x720px
                    </Typography>
                  </Box>
                )}
              </Box>
              {errors.thumbnail && (
                <Alert severity="error" sx={{ mt: 1 }}>{errors.thumbnail}</Alert>
              )}
            </Grid>
          </Grid>
        );
      
      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Video Title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                error={!!errors.title}
                helperText={errors.title || `${formData.title.length}/100 characters`}
                inputProps={{ maxLength: 100 }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                error={!!errors.description}
                helperText={errors.description || `${formData.description.length}/5000 characters`}
                inputProps={{ maxLength: 5000 }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                label="Category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                error={!!errors.category}
                helperText={errors.category}
              >
                {categories.map((cat) => (
                  <MenuItem key={cat._id} value={cat._id}>
                    {cat.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                label="Difficulty Level"
                value={formData.difficulty}
                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
              >
                <MenuItem value="beginner">Beginner</MenuItem>
                <MenuItem value="intermediate">Intermediate</MenuItem>
                <MenuItem value="advanced">Advanced</MenuItem>
              </TextField>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Tags"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                error={!!errors.tags}
                helperText={errors.tags || "Separate tags with commas"}
                placeholder="e.g., javascript, programming, tutorial"
              />
            </Grid>
            
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isPremium}
                    onChange={(e) => setFormData({ ...formData, isPremium: e.target.checked })}
                  />
                }
                label="Premium Content (Requires subscription)"
              />
            </Grid>
          </Grid>
        );
      
      case 2:
        return (
          <Box>
            <Alert severity="info" sx={{ mb: 3 }}>
              Please review your video details before publishing
            </Alert>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="textSecondary">
                  Title
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {formData.title}
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="textSecondary">
                  Category
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {categories.find(c => c._id === formData.category)?.name}
                </Typography>
              </Grid>
              
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="textSecondary">
                  Description
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {formData.description}
                </Typography>
              </Grid>
              
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="textSecondary">
                  Tags
                </Typography>
                <Box sx={{ mt: 1 }}>
                  {formData.tags.split(',').map((tag, index) => (
                    <Chip key={index} label={tag.trim()} size="small" sx={{ mr: 1 }} />
                  ))}
                </Box>
              </Grid>
              
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="textSecondary">
                  Files
                </Typography>
                <Box sx={{ mt: 1 }}>
                  <Chip 
                    icon={<VideoCall />} 
                    label={files.video?.name} 
                    sx={{ mr: 1 }}
                  />
                  <Chip 
                    icon={<Image />} 
                    label={files.thumbnail?.name}
                  />
                </Box>
              </Grid>
            </Grid>
            
            {errors.submit && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {errors.submit}
              </Alert>
            )}
          </Box>
        );
      
      default:
        return null;
    }
  };

  return (
    <Container maxWidth="lg" className="video-upload-container">
      <Paper elevation={3} className="upload-paper">
        <Typography variant="h4" className="upload-title">
          Upload Video
        </Typography>
        
        <Stepper activeStep={activeStep} sx={{ mt: 3, mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
        
        {loading && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" gutterBottom>
              Uploading... {uploadProgress}%
            </Typography>
            <LinearProgress variant="determinate" value={uploadProgress} />
          </Box>
        )}
        
        <Box className="step-content">
          {renderStepContent()}
        </Box>
        
        <Box className="upload-actions">
          <Button
            disabled={activeStep === 0}
            onClick={handleBack}
          >
            Back
          </Button>
          <Box sx={{ flex: '1 1 auto' }} />
          {activeStep === steps.length - 1 ? (
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={loading}
              startIcon={loading ? null : <CloudUpload />}
            >
              {loading ? 'Uploading...' : 'Publish Video'}
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleNext}
            >
              Next
            </Button>
          )}
        </Box>
      </Paper>
    </Container>
  );
};

export default VideoUpload;