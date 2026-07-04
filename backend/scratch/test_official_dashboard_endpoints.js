import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Issue from '../models/Issue.js';

dotenv.config();

const runTest = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/civicconnect');
    console.log('✅ Connected to DB');

    // Find the official user we created
    const officialUser = await User.findOne({ email: /official.*@test.com/i });
    if (!officialUser) {
      console.error('❌ Official user not found!');
      return;
    }
    console.log(`Testing with user: ${officialUser.name} (${officialUser.email}), Dept: "${officialUser.department}"`);

    // Let's call the controller logic directly with a mock req/res to verify execution
    const { getAssignedIssues, getOfficialStats } = await import('../controllers/officialController.js');

    // Mock request and response
    const mockReq = {
      user: officialUser
    };
    
    let issuesResData = null;
    const mockResIssues = {
      json: (data) => {
        issuesResData = data;
      }
    };

    console.log('\n--- 1. Testing getAssignedIssues ---');
    await getAssignedIssues(mockReq, mockResIssues, (err) => {
      if (err) console.error('Error in middleware:', err);
    });
    console.log('Success:', issuesResData?.success);
    console.log('Total issues returned:', issuesResData?.data?.length);

    let statsResData = null;
    const mockResStats = {
      json: (data) => {
        statsResData = data;
      }
    };

    console.log('\n--- 2. Testing getOfficialStats ---');
    await getOfficialStats(mockReq, mockResStats, (err) => {
      if (err) console.error('Error in middleware:', err);
    });
    console.log('Success:', statsResData?.success);
    console.log('Stats returned:', JSON.stringify(statsResData?.data, null, 2));

  } catch (err) {
    console.error('❌ Error during official dashboard endpoints test:', err);
  } finally {
    await mongoose.disconnect();
  }
};

runTest();
