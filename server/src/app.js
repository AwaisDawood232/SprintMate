import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import issueRoutes from './routes/issueRoutes.js';
import sprintRoutes from './routes/sprintRoutes.js';
import searchRoutes from './routes/searchRoutes.js';
import filterRoutes from './routes/filterRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import teamRoutes from './routes/teamRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();
const clientDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');

app.set('trust proxy', 1); // Render sits behind a proxy; needed for rate limits and secure cookies
app.use(helmet({ contentSecurityPolicy: false, crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' } })); // Secure headers; popups allowed for Google login
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));  // Allows the React dev server to call the API
app.use(express.json());                                               // Parses JSON request bodies
app.use(cookieParser());                                               // Parses cookies from requests
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));    // Logs each request in dev mode

// Health check route to confirm the API is running.
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'SprintMate API' });
});

app.use('/api/auth', authRoutes);                   // Register, login, profile
app.use('/api/users', userRoutes);                  // User search and admin tools
app.use('/api/projects', projectRoutes);            // Projects, members, stars
app.use('/api/issues', issueRoutes);                // Issues, comments, my work
app.use('/api/sprints', sprintRoutes);              // Sprint start, complete, burndown
app.use('/api/search', searchRoutes);               // Global search
app.use('/api/filters', filterRoutes);              // JQL-style queries and saved filters
app.use('/api/notifications', notificationRoutes);  // Bell notifications
app.use('/api/dashboards', dashboardRoutes);        // Personal dashboards and widgets
app.use('/api/team', teamRoutes);                   // People and workload

// In production, serve the built React app and send every other page to index.html.
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^\/(?!api\/|socket\.io\/).*/, (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use(notFound);
app.use(errorHandler);

export default app;



