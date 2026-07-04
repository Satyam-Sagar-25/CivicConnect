import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/civicconnect');
  const user = await User.findOne({ firebaseUid: '2EGGmqe2fIREzGmGircPhs4GKyp1' });
  console.log('User found by UID:', user);
  await mongoose.disconnect();
};

run();
