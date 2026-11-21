// import dotenv from 'dotenv';
// dotenv.config();

// import http from 'http';
// import app from './app.js';
// import connectDB from './config/db.js';

// const PORT = process.env.PORT || 5000;

// // Connects to the database, then starts the HTTP server.
// const startServer = async () => {
//   await connectDB();
//   const server = http.createServer(app);
//   server.listen(PORT, () => console.log(`SprintMate server running on port ${PORT}`));
// };

// startServer();




import 'dotenv/config';
import http from 'http';
import app from './app.js';
import connectDB from './config/db.js';

const PORT = process.env.PORT || 5000;

// Connects to the database, then starts the HTTP server.
const startServer = async () => {
  try {
    await connectDB();

    const server = http.createServer(app);

    server.listen(PORT, () => {
      console.log(`SprintMate server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

startServer();
