const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');

dotenv.config();

const app = express();

// Security Middlewares
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      ...helmet.contentSecurityPolicy.getDefaultDirectives(),
      "frame-ancestors": ["'self'", "http://localhost:*", "http://127.0.0.1:*", process.env.CLIENT_URL],
    },
  },
  crossOriginResourcePolicy: { policy: "cross-origin" },
  frameguard: false, // Disable X-Frame-Options to allow framing from different ports on localhost
}));

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    
    // Normalize origin by removing trailing slash
    const normalizedOrigin = origin.replace(/\/$/, "");
    
    const allowedOrigins = [
      /^http:\/\/localhost:\d+$/, 
      /^http:\/\/127\.0\.0\.1:\d+$/,
      process.env.CLIENT_URL ? process.env.CLIENT_URL.replace(/\/$/, "") : null
    ].filter(Boolean);
    
    const isAllowed = allowedOrigins.some(pattern => {
      if (pattern instanceof RegExp) return pattern.test(normalizedOrigin);
      return pattern === normalizedOrigin;
    });
    
    if (isAllowed) {
      callback(null, true);
    } else {
      console.error(`CORS BLOCKED: Origin ${origin} not in allowed list:`, allowedOrigins);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve uploaded files (PDFs)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Basic health check route
app.get('/api/health', (req, res) => {
  res.json({ message: 'Welcome to Li-Math API' });
});

// Import routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/courses', require('./routes/course.routes'));
app.use('/api/lessons', require('./routes/lesson.routes'));
app.use('/api/exercises', require('./routes/exercise.routes'));
app.use('/api/exams', require('./routes/exam.routes'));

module.exports = app;
