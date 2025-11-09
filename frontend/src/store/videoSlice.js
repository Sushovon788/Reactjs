import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import videoService from '../services/videoService';

// ===================================
// Async Thunks
// ===================================

export const fetchVideos = createAsyncThunk(
  'videos/fetchVideos',
  async (params, { rejectWithValue }) => {
    try {
      const data = await videoService.getVideos(params);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch videos');
    }
  }
);

export const fetchVideoById = createAsyncThunk(
  'videos/fetchVideoById',
  async (videoId, { rejectWithValue }) => {
    try {
      const data = await videoService.getVideoById(videoId);
      return data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch video');
    }
  }
);

export const searchVideos = createAsyncThunk(
  'videos/searchVideos',
  async ({ query, filters }, { rejectWithValue }) => {
    try {
      const data = await videoService.searchVideos(query, filters);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Search failed');
    }
  }
);

export const fetchTrendingVideos = createAsyncThunk(
  'videos/fetchTrending',
  async (_, { rejectWithValue }) => {
    try {
      const data = await videoService.getTrendingVideos();
      return data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch trending videos');
    }
  }
);

export const fetchLikedVideos = createAsyncThunk(
  'videos/fetchLiked',
  async (params, { rejectWithValue }) => {
    try {
      const data = await videoService.getLikedVideos(params);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch liked videos');
    }
  }
);

// ===================================
// Initial State
// ===================================

const initialState = {
  // Main video list
  videos: [],
  currentPage: 1,
  totalPages: 1,
  totalVideos: 0,
  
  // Currently viewed video
  currentVideo: null,
  
  // Search state
  searchResults: [],
  searchTotalPages: 1,
  searchQuery: '',
  
  // Other lists
  trending: [],
  liked: [],
  
  // Status
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

// ===================================
// Slice Definition
// ===================================

const videoSlice = createSlice({
  name: 'videos',
  initialState,
  reducers: {
    clearCurrentVideo: (state) => {
      state.currentVideo = null;
    },
    updateVideoLike: (state, action) => {
      const { videoId, isLiked, likes } = action.payload;
      
      const update = (video) => {
        if (video?._id === videoId) {
          video.isLiked = isLiked;
          video.likes = likes;
        }
      };

      state.videos.forEach(update);
      state.searchResults.forEach(update);
      state.trending.forEach(update);
      state.liked.forEach(update);
      if (state.currentVideo?._id === videoId) {
        update(state.currentVideo);
      }
    },
    addCommentToVideo: (state, action) => {
      const { videoId, comment } = action.payload;
      if (state.currentVideo?._id === videoId) {
        state.currentVideo.comments.unshift(comment);
        state.currentVideo.commentCount += 1;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // fetchVideos
      .addCase(fetchVideos.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchVideos.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.videos = action.payload.data;
        state.currentPage = action.payload.currentPage;
        state.totalPages = action.payload.totalPages;
        state.totalVideos = action.payload.total;
      })
      .addCase(fetchVideos.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      
      // fetchVideoById
      .addCase(fetchVideoById.pending, (state) => {
        state.status = 'loading';
        state.currentVideo = null;
      })
      .addCase(fetchVideoById.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.currentVideo = action.payload;
      })
      .addCase(fetchVideoById.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })

      // searchVideos
      .addCase(searchVideos.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(searchVideos.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.searchResults = action.payload.data;
        state.searchTotalPages = action.payload.totalPages;
        state.searchQuery = action.meta.arg.query;
      })
      .addCase(searchVideos.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      
      // fetchTrendingVideos
      .addCase(fetchTrendingVideos.fulfilled, (state, action) => {
        state.trending = action.payload;
      })
      
      // fetchLikedVideos
      .addCase(fetchLikedVideos.fulfilled, (state, action) => {
        state.liked = action.payload.data;
      });
  }
});

export const { clearCurrentVideo, updateVideoLike, addCommentToVideo } = videoSlice.actions;

export default videoSlice.reducer;