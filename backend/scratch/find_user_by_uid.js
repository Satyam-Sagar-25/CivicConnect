import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/civicconnect');
  const user = await User.findOne({ firebaseUid: '1P4byOtJE9MKU7M1kGKFf33hiTq2' });
  console.log('User found by UID:', user);
  
  const userByEmail = await User.findOne({ email: 'municipal@gmail.com' });
  console.log('User found by email municipal@gmail.com:', userByEmail);
  
  await mongoose.disconnect();
};

run();
