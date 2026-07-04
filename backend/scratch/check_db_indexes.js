import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/civicconnect');
  const db = mongoose.connection.db;
  
  // Get all indexes for users collection
  const indexes = await db.collection('users').indexes();
  console.log('Users collection indexes:', JSON.stringify(indexes, null, 2));
  
  // Get all users in users collection
  const users = await db.collection('users').find({}).toArray();
  console.log('Total users in DB:', users.length);
  users.forEach(u => {
    console.log(`- ID: ${u._id}, Email: ${u.email}, FirebaseUid: ${u.firebaseUid}, Role: ${u.role}, Dept: ${u.department}`);
  });
  
  await mongoose.disconnect();
};

run();
