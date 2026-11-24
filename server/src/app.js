import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import projectRoutes from './routes/projectRoutes.js';
import issueRoutes from './routes/issueRoutes.js';
import sprintRoutes from './routes/sprintRoutes.js';
import searchRoutes from './routes/searchRoutes.js';
import filterRoutes from './routes/filterRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

const app = express();

app.use(helmet());                                                      // Adds secure HTTP headers
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));   // Allows the React app to call the API
app.use(express.json());                                                // Parses JSON request bodies
app.use(cookieParser());                                                // Parses cookies from requests
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));     // Logs each request in dev mode

// Health check route to confirm the API is running.
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'SprintMate API' });
});


// Api Routes

app.use('/api/auth', authRoutes);   // Register, login, profile
app.use('/api/users', userRoutes);  // User search and admin tools
app.use('/api/projects', projectRoutes);  // Projects, members, stars
app.use('/api/issues', issueRoutes);      // Issues, comments, my work
app.use('/api/sprints', sprintRoutes);    // Sprint start, complete, burndown
app.use('/api/search', searchRoutes);               // Global search
app.use('/api/filters', filterRoutes);              // JQL-style queries and saved filters
app.use('/api/notifications', notificationRoutes);  // Bell notifications


app.use(notFound);
app.use(errorHandler);

export default app;