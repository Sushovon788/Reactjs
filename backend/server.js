// ===================================
// Main Server File for StudyBuzz
// ===================================

// --- Module Imports ---
const express = require('express');
const http = require('http'); // Required for Socket.IO
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet'); // For security headers
const morgan = require('morgan');// For request logging
const socketIO = require('socket.io');
const path = require('path');

// --- Environment Configuration ---
dotenv.config();

// --- App & Server Initialization ---
const app = express();
const server = http.createServer(app); // Create an HTTP server from the Express app

// --- Middleware Setup ---
// IMPORTANT: Middleware must be set up BEFORE routes.

// 1. Security Headers: Adds various HTTP headers to secure your app.
app.use(helmet());

// 2. CORS: Enable Cross-Origin Resource Sharing for your frontend.
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// 3. Body Parsers: Crucial for reading `req.body` from incoming requests.
// This was the fix for your "User validation failed" error.
app.use(express.json({ limit: '50mb' })); // Parses incoming JSON requests.
app.use(express.urlencoded({ extended: true, limit: '50mb' })); // Parses URL-encoded data.

// 4. Request Logging: Logs HTTP requests to the console for debugging (in development).
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// --- Database Connection ---
const connectDB = require('./config/db');
connectDB();

// --- API Routes ---
// All your API endpoints are defined here.
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/videos', require('./routes/videoRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/playlists', require('./routes/playlistRoutes'));
app.use('/api/comments', require('./routes/commentRoutes'));
app.use('/api/quizzes', require('./routes/quizRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// --- Frontend Build & Static Files (for Production) ---
// This section serves your React app when you deploy to a single server.
if (process.env.NODE_ENV === 'production') {
  // Set the build folder for static assets
  app.use(express.static(path.join(__dirname, '../frontend/build')));

  // For any route that is not an API route, send the React app's index.html
  app.get('*', (req, res) =>
    res.sendFile(path.resolve(__dirname, '../frontend', 'build', 'index.html'))
  );
} else {
  // A simple welcome message for the API root in development
  app.get('/', (req, res) => {
    res.send('StudyBuzz API is running...');
  });
}

// --- Centralized Error Handling Middleware ---
// This will catch any errors that occur in your routes.
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
app.use(notFound); // Handles 404 Not Found errors
app.use(errorHandler); // Handles all other errors (500 Server Error)

// --- Server Startup ---
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`✅ Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// --- Handle Unhandled Promise Rejections ---
process.on('unhandledRejection', (err, promise) => {
  console.error(`❌ Unhandled Rejection: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});

// Socket.IO setup
const io = socketIO(server, {
  cors: {
    origin: "*", // In production, specify your frontend URL
    methods: ["GET", "POST"]
  }
});

// Socket.IO events
io.on('connection', (socket) => {
  console.log(`⚡: ${socket.id} user connected`);
  
  socket.on('message', (data) => {
    console.log('Message received:', data);
    io.emit('response', data); // Broadcast to all clients
  });
  
  socket.on('disconnect', () => {
    console.log(`🔥: ${socket.id} user disconnected`);
  });
});

// REST API routes