import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

const app = express();

app.use(helmet());                                                        // Adds secure HTTP headers
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));     // Allows the React app to call the API
app.use(express.json());                                                  // Parses JSON request bodies
app.use(cookieParser());                                                  // Parses cookies from requests
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));       // Logs each request in dev mode

// Health check route to confirm the API is running.
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'SprintMate API' });
});

// Handles any request to an unknown route with a 404 response.
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Catches all errors and sends a consistent JSON error response.
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({ message: err.message || 'Server error' });
});

export default app;


