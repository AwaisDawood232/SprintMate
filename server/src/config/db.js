
import mongoose from 'mongoose';
import dns from 'node:dns';

// Configure DNS servers for MongoDB Atlas.
dns.setServers(['8.8.8.8', '1.1.1.1']);

// Connects the application to MongoDB Atlas.
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
};

export default connectDB;
