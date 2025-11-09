import React from 'react';
import {
  Box,
  Button,
  CircularProgress,
  LinearProgress,
  Typography,
  Skeleton,
  Fade,
  Backdrop
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { School, AutoStories, Psychology } from '@mui/icons-material';
import './Common.css';

// Main Loader Component
export const Loader = ({ 
  type = 'circular', 
  size = 'medium', 
  text = '', 
  fullScreen = false,
  backdrop = false,
  progress = null 
}) => {
  const sizes = {
    small: 20,
    medium: 40,
    large: 60
  };

  const renderLoader = () => {
    switch (type) {
      case 'circular':
        return (
          <Box className="circular-loader">
            <CircularProgress 
              size={sizes[size]} 
              thickness={4}
              className="loader-spinner"
            />
            {text && (
              <Typography variant="body2" className="loader-text">
                {text}
              </Typography>
            )}
          </Box>
        );

      case 'linear':
        return (
          <Box className="linear-loader">
            <LinearProgress 
              variant={progress !== null ? 'determinate' : 'indeterminate'}
              value={progress}
              className="loader-progress"
            />
            {text && (
              <Typography variant="body2" className="loader-text">
                {text}
              </Typography>
            )}
          </Box>
        );

      case 'dots':
        return (
          <Box className="dots-loader">
            <span className="dot"></span>
            <span className="dot"></span>
            <span className="dot"></span>
            {text && (
              <Typography variant="body2" className="loader-text">
                {text}
              </Typography>
            )}
          </Box>
        );

      case 'pulse':
        return (
          <Box className="pulse-loader">
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                opacity: [1, 0.5, 1]
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <School fontSize="large" className="pulse-icon" />
            </motion.div>
            {text && (
              <Typography variant="body2" className="loader-text">
                {text}
              </Typography>
            )}
          </Box>
        );

      case 'book':
        return (
          <Box className="book-loader">
            <motion.div
              animate={{
                rotateY: [0, 180, 360]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "linear"
              }}
            >
              <AutoStories fontSize="large" className="book-icon" />
            </motion.div>
            {text && (
              <Typography variant="body2" className="loader-text">
                {text}
              </Typography>
            )}
          </Box>
        );

      default:
        return <CircularProgress />;
    }
  };

  const content = (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`loader-container ${fullScreen ? 'fullscreen' : ''}`}
    >
      {renderLoader()}
    </motion.div>
  );

  if (backdrop) {
    return (
      <Backdrop open={true} className="loader-backdrop">
        {content}
      </Backdrop>
    );
  }

  return fullScreen ? (
    <Box className="loader-fullscreen">
      {content}
    </Box>
  ) : content;
};

// Page Loader Component
export const PageLoader = ({ message = 'Loading...' }) => {
  const tips = [
    'Did you know? You can create custom playlists!',
    'Tip: Use keyboard shortcuts for faster navigation',
    'Complete quizzes to earn bonus points!',
    'Join study groups to learn together',
    'Premium members get access to exclusive content'
  ];

  const [currentTip] = React.useState(
    tips[Math.floor(Math.random() * tips.length)]
  );

  return (
    <Box className="page-loader">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="loader-content"
      >
        <Box className="loader-logo">
          <motion.div
            animate={{
              rotate: 360
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "linear"
            }}
          >
            <School fontSize="large" className="logo-icon" />
          </motion.div>
          <Typography variant="h5" className="logo-text">
            StudyBuzz
          </Typography>
        </Box>
        
        <LinearProgress className="page-progress" />
        
        <Typography variant="body1" className="loading-message">
          {message}
        </Typography>
        
        <Box className="loading-tip">
          <Psychology fontSize="small" />
          <Typography variant="caption">
            {currentTip}
          </Typography>
        </Box>
      </motion.div>
    </Box>
  );
};

// Skeleton Loader Component
export const SkeletonLoader = ({ type = 'card', count = 1 }) => {
  const renderSkeleton = () => {
    switch (type) {
      case 'card':
        return (
          <Box className="skeleton-card">
            <Skeleton variant="rectangular" height={180} />
            <Box sx={{ p: 2 }}>
              <Skeleton variant="text" />
              <Skeleton variant="text" width="60%" />
            </Box>
          </Box>
        );

      case 'list':
        return (
          <Box className="skeleton-list">
            <Box sx={{ display: 'flex', alignItems: 'center', p: 2 }}>
              <Skeleton variant="circular" width={40} height={40} />
              <Box sx={{ ml: 2, flex: 1 }}>
                <Skeleton variant="text" />
                <Skeleton variant="text" width="60%" />
              </Box>
            </Box>
          </Box>
        );

      case 'table':
        return (
          <Box className="skeleton-table">
            <Skeleton variant="rectangular" height={50} />
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} variant="rectangular" height={40} sx={{ mt: 1 }} />
            ))}
          </Box>
        );

      case 'video':
        return (
          <Box className="skeleton-video">
            <Skeleton variant="rectangular" height={200} />
            <Box sx={{ p: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Skeleton variant="circular" width={40} height={40} />
                <Box sx={{ ml: 2, flex: 1 }}>
                  <Skeleton variant="text" />
                  <Skeleton variant="text" width="40%" />
                </Box>
              </Box>
            </Box>
          </Box>
        );

      default:
        return <Skeleton variant="rectangular" height={200} />;
    }
  };

  return (
    <AnimatePresence>
      {[...Array(count)].map((_, index) => (
        <Fade in key={index} timeout={300 * (index + 1)}>
          <Box>{renderSkeleton()}</Box>
        </Fade>
      ))}
    </AnimatePresence>
  );
};

// Button Loader Component
export const ButtonLoader = ({ loading, children, ...props }) => {
  return (
    <Button
      {...props}
      disabled={loading || props.disabled}
      className={`button-with-loader ${props.className || ''}`}
    >
      {loading ? (
        <CircularProgress size={20} className="button-loader" />
      ) : children}
    </Button>
  );
};

// Lazy Load Wrapper
export const LazyLoadWrapper = ({ children, height = 200 }) => {
  const [isVisible, setIsVisible] = React.useState(false);
  const ref = React.useRef();

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ minHeight: height }}>
      {isVisible ? children : <SkeletonLoader type="card" />}
    </div>
  );
};

export default Loader;