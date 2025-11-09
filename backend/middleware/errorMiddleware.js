// Middleware for handling 404 Not Found errors
const notFound = (req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    res.status(404);
    next(error);
  };
  
  // Middleware for handling all other errors
  const errorHandler = (err, req, res, next) => {
    // Sometimes an error comes in with a 200 status code, we want to default to 500 if so
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    res.status(statusCode);
  
    console.error(`❌ ERROR: ${err.message}`);
  
    res.json({
      message: err.message,
      // Include stack trace only in development mode for security
      stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
  };
  
  module.exports = { notFound, errorHandler };