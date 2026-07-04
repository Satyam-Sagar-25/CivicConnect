import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Discussion from '../models/Discussion.js';
import User from '../models/User.js';

dotenv.config();

const runTest = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/civicconnect';
    console.log('Connecting to database:', uri);
    await mongoose.connect(uri);
    console.log('Connected to database.');

    // Find a user
    const user = await User.findOne({});
    if (!user) {
      console.error('No users found in database.');
      process.exit(1);
    }
    console.log(`Using user: ${user.name} (${user.email}) - ${user._id}`);

    // Create a discussion post
    const testTitle = 'Test Title ' + Date.now();
    const discussion = await Discussion.create({
      title: testTitle,
      content: 'This is a test discussion content to verify database persistence.',
      category: 'Infrastructure',
      coverImage: 'data:image/jpeg;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', // base64 fallback
      author: user._id,
    });

    console.log('Successfully created discussion:');
    console.log(discussion);

    // Verify it is in the database
    const found = await Discussion.findById(discussion._id).populate('author', 'name email');
    console.log('Successfully queried discussion from DB:');
    console.log(found);

    if (found.title === testTitle) {
      console.log('✅ TEST PASSED: Discussion matches title.');
    } else {
      console.log('❌ TEST FAILED: Title mismatch.');
    }

    // Clean up
    await Discussion.findByIdAndDelete(discussion._id);
    console.log('Cleaned up test discussion.');

    await mongoose.disconnect();
    console.log('Disconnected.');
  } catch (error) {
    console.error('Test error:', error);
    process.exit(1);
  }
};

runTest();
