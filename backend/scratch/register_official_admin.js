import admin from '../config/firebase.js';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const runTest = async () => {
  const email = `official.${Date.now()}@test.com`;
  const password = 'Password123!';
  const name = 'Test Municipal Official';
  const role = 'official';
  const department = 'Street Lighting Department';

  console.log(`Step 1: Creating user in Firebase Auth with email: ${email}...`);
  try {
    const firebaseUser = await admin.auth().createUser({
      email,
      password,
      displayName: name
    });
    console.log('✅ Firebase user created successfully, UID:', firebaseUser.uid);

    console.log('Step 2: Calling backend registration endpoint...');
    const payload = {
      firebaseUid: firebaseUser.uid,
      name,
      email,
      role,
      department
    };

    const res = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    console.log('Response status:', res.status);
    const data = await res.json();
    console.log('Response body:', data);
  } catch (err) {
    console.error('❌ Error during registration verification:', err);
  } finally {
    await mongoose.disconnect();
  }
};

runTest();
