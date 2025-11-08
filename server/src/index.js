import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';

import authRoutes from './routes/auth.js';
import lessonRoutes from './routes/lessons.js';
import childrenRoutes from './routes/children.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000; // Changed to port 3000

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/auth', childrenRoutes); // Child routes are under /api/auth

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// MongoDB connection
// Connect to MongoDB and start server
try {
  console.log('Attempting to connect to MongoDB at:', process.env.MONGODB_URI || 'mongodb://localhost:27017/homeschool-app');
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/homeschool-app', {
    useNewUrlParser: true,
    useUnifiedTopology: true
  });
  console.log('Connected to MongoDB successfully');
  
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log('CORS enabled for:', process.env.FRONTEND_URL || 'http://localhost:5173');
  });
} catch (error) {
  console.error('Server startup error:', error);
  console.error('Environment variables:', {
    PORT: process.env.PORT,
    MONGODB_URI: process.env.MONGODB_URI,
    FRONTEND_URL: process.env.FRONTEND_URL
  });
  process.exit(1);
}