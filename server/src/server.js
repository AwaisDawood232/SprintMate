import 'dotenv/config';
import http from 'http';
import app from './app.js';
import connectDB from './config/db.js';

const PORT = process.env.PORT || 5000;

// Connects to the database, then starts the HTTP server.
const startServer = async () => {
  try {
    await connectDB();
    http.createServer(app).listen(PORT, () => console.log(`SprintMate server running on port ${PORT}`));
  } catch {
    process.exit(1);
  }
};

startServer();

