import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

const run = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/civicconnect';
  await mongoose.connect(uri);
  const users = await User.find({});
  console.log("USERS IN DB:");
  users.forEach(u => {
    console.log(`- ID: ${u._id}, Name: ${u.name}, Email: ${u.email}, Role: ${u.role}, Dept: ${u.department}`);
  });
  process.exit(0);
};

run().catch(err => {
  console.error(err);
  process.exit(1);
});
