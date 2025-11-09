import api from './api';
import toast from 'react-hot-toast';

const videoService = {
  /**
   * Fetch a list of videos with optional filters
   * @param {object} params - Query parameters for filtering and pagination
   * @returns {Promise<object>}
   */
  getVideos: async (params = {}) => {
    try {
      const response = await api.get('/videos', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching videos:', error);
      throw error;
    }
  },

  /**
   * Fetch a single video by its ID
   * @param {string} videoId - The ID of the video
   * @returns {Promise<object>}
   */
  getVideoById: async (videoId) => {
    try {
      const response = await api.get(`/videos/${videoId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching video ${videoId}:`, error);
      throw error;
    }
  },

  /**
   * Upload a new video
   * @param {FormData} formData - The video file and metadata
   * @param {function} onUploadProgress - Callback for upload progress
   * @returns {Promise<object>}
   */
  uploadVideo: async (formData, onUploadProgress) => {
    try {
      const response = await api.post('/videos/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress
      });
      toast.success('Video uploaded successfully!');
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Video upload failed');
      throw error;
    }
  },

  /**
   * Update an existing video
   * @param {string} videoId - The ID of the video to update
   * @param {object} videoData - The updated video data
   * @returns {Promise<object>}
   */
  updateVideo: async (videoId, videoData) => {
    try {
      const response = await api.put(`/videos/${videoId}`, videoData);
      toast.success('Video updated successfully');
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update video');
      throw error;
    }
  },

  /**
   * Delete a video
   * @param {string} videoId - The ID of the video to delete
   * @returns {Promise<object>}
   */
  deleteVideo: async (videoId) => {
    try {
      const response = await api.delete(`/videos/${videoId}`);
      toast.success('Video deleted successfully');
      return response.data;
    } catch (error) {
      toast.error('Failed to delete video');
      throw error;
    }
  },

  /**
   * Like or unlike a video
   * @param {string} videoId - The ID of the video
   * @returns {Promise<object>}
   */
  toggleLike: async (videoId) => {
    try {
      const response = await api.post(`/videos/${videoId}/like`);
      return response.data;
    } catch (error) {
      console.error('Error toggling like:', error);
      throw error;
    }
  },

  /**
   * Dislike or remove dislike from a video
   * @param {string} videoId - The ID of the video
   * @returns {Promise<object>}
   */
  toggleDislike: async (videoId) => {
    try {
      const response = await api.post(`/videos/${videoId}/dislike`);
      return response.data;
    } catch (error) {
      console.error('Error toggling dislike:', error);
      throw error;
    }
  },

  /**
   * Update the user's watch progress for a video
   * @param {string} videoId - The ID of the video
   * @param {number} progress - The watch progress percentage
   * @returns {Promise<object>}
   */
  updateProgress: async (videoId, progress) => {
    try {
      const response = await api.post(`/videos/${videoId}/progress`, { progress });
      return response.data;
    } catch (error) {
      // This can be a frequent call, so handle errors silently in the console
      console.error('Error updating progress:', error);
      throw error;
    }
  },
  
  /**
   * Fetch recommended videos for the user or a specific video
   * @param {string} [videoId] - Optional video ID to get related recommendations
   * @returns {Promise<object>}
   */
  getRecommendations: async (videoId) => {
    try {
      const endpoint = videoId ? `/videos/${videoId}/recommendations` : '/videos/recommendations';
      const response = await api.get(endpoint);
      return response.data;
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      throw error;
    }
  },

  /**
   * Search for videos
   * @param {string} query - The search query
   * @param {object} [filters] - Additional filters (e.g., category, duration)
   * @returns {Promise<object>}
   */
  searchVideos: async (query, filters = {}) => {
    try {
      const response = await api.get('/videos/search', {
        params: { q: query, ...filters }
      });
      return response.data;
    } catch (error) {
      console.error('Error searching videos:', error);
      throw error;
    }
  },
  
  /**
   * Fetch trending videos
   * @returns {Promise<object>}
   */
  getTrendingVideos: async () => {
    try {
      const response = await api.get('/videos/trending');
      return response.data;
    } catch (error) {
      console.error('Error fetching trending videos:', error);
      throw error;
    }
  },

  /**
   * Get all liked videos for the current user
   * @returns {Promise<object>}
   */
  getLikedVideos: async (params = {}) => {
    try {
      const response = await api.get('/videos/liked', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching liked videos:', error);
      throw error;
    }
  },
  
  /**
   * Get watch history for the current user
   * @returns {Promise<object>}
   */
  getWatchHistory: async (params = {}) => {
    try {
      const response = await api.get('/user/watch-history', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching watch history:', error);
      throw error;
    }
  },
  
  /**
   * Clear watch history
   * @param {string} [period] - Optional period ('today', 'all')
   * @returns {Promise<object>}
   */
  clearWatchHistory: async (period = 'all') => {
    try {
      const response = await api.delete('/user/watch-history', {
        params: { period }
      });
      toast.success('Watch history cleared');
      return response.data;
    } catch (error)
      {
      toast.error('Failed to clear watch history');
      throw error;
    }
  },

  /**
   * Report a video
   * @param {string} videoId - The ID of the video to report
   * @param {string} reason - The reason for reporting
   * @param {string} [description] - Optional description
   * @returns {Promise<object>}
   */
  reportVideo: async (videoId, reason, description = '') => {
    try {
      const response = await api.post(`/videos/${videoId}/report`, { reason, description });
      toast.success('Video reported successfully. Thank you for your feedback.');
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to report video');
      throw error;
    }
  }
};

export default videoService;