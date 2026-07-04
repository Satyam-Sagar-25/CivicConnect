import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/civicconnect');
  const counts = await User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]);
  console.log('User counts by role:', counts);
  await mongoose.disconnect();
};

run();
