import 'dotenv/config';
import http from 'http';
import app from './app.js';
import connectDB from './config/db.js';
import { initSockets } from './sockets/index.js';

const PORT = process.env.PORT || 5000;

// Connects to the database, then starts the HTTP server with real-time sockets attached.
const startServer = async () => {
  try {
    await connectDB();
    const server = http.createServer(app);
    initSockets(server);
    server.listen(PORT, () => console.log(`SprintMate server running on port ${PORT}`));
  } catch {
    process.exit(1);
  }
};

startServer();


