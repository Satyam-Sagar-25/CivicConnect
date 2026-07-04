import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Issue from '../models/Issue.js';
import { getCategoryFromDepartment } from '../controllers/officialController.js';

dotenv.config();

const runVerification = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/civicconnect';
    console.log('Connecting to database:', uri);
    await mongoose.connect(uri);
    console.log('✅ Connected to database.');

    // 1. Verify getCategoryFromDepartment mapping
    console.log('\n--- 1. Verifying Category Mapping ---');
    const testCases = [
      { dept: 'Road & Pothole Department', expected: 'Roads' },
      { dept: 'Road Damage Department', expected: 'Roads' },
      { dept: 'Sanitation & Waste Management', expected: 'Sanitation' },
      { dept: 'Drainage & Sewerage', expected: 'Drainage' },
      { dept: 'Street Lighting Department', expected: 'Electricity' },
      { dept: 'Electrical Maintenance', expected: 'Electricity' },
      { dept: 'Water Supply Department', expected: 'Water Supply' },
      { dept: 'Parks & Public Spaces', expected: 'Parks' },
      { dept: 'Traffic & Public Safety', expected: 'Safety' },
      { dept: 'Public Infrastructure', expected: 'Roads' },
      { dept: 'Other Civic Departments', expected: 'Others' }
    ];

    for (const tc of testCases) {
      const result = getCategoryFromDepartment(tc.dept);
      if (result === tc.expected) {
        console.log(`✅ Mapping success: "${tc.dept}" -> "${result}"`);
      } else {
        console.error(`❌ Mapping failure: "${tc.dept}" expected "${tc.expected}" but got "${result}"`);
      }
    }

    // 2. Verify User registration persistence
    console.log('\n--- 2. Verifying User Registration Persistence ---');
    const testEmail = `test.official.${Date.now()}@email.com`;
    const testFirebaseUid = `uid_${Date.now()}`;
    const testDept = 'Street Lighting Department';

    // Simulate User.create
    const createdUser = await User.create({
      firebaseUid: testFirebaseUid,
      name: 'Test Official Light',
      email: testEmail,
      role: 'official',
      department: testDept
    });

    console.log(`✅ Test official created in DB: ID=${createdUser._id}, Email=${createdUser.email}`);
    if (createdUser.department === testDept) {
      console.log(`✅ Department persisted successfully: "${createdUser.department}"`);
    } else {
      console.error(`❌ Department mismatch: expected "${testDept}" but got "${createdUser.department}"`);
    }

    // 3. Verify Official issues query logic
    console.log('\n--- 3. Verifying Official Department Issues Access ---');
    const mappedCategory = getCategoryFromDepartment(testDept); // Electricity
    console.log(`Official department is "${testDept}" (mapped category: "${mappedCategory}")`);

    // Let's count matching issues in the DB for this official
    const query = {
      $or: [
        { department: testDept },
        { category: mappedCategory },
        { category: testDept },
        { assignedTo: createdUser._id }
      ]
    };

    const issues = await Issue.find(query);
    console.log(`✅ Found ${issues.length} issues assigned/matching this official's department in database.`);
    for (const issue of issues) {
      console.log(`  - Issue #${issue.issueNumber}: Category="${issue.category}", Department="${issue.department}"`);
    }

    // 4. Clean up test user
    await User.findByIdAndDelete(createdUser._id);
    console.log('✅ Cleaned up test user.');

    // 5. Verify Admin Stats counts
    console.log('\n--- 5. Verifying Admin Stats ---');
    const [
      totalRegisteredUsers,
      totalCitizens,
      totalOfficials,
      totalModerators,
      totalAdmins,
      totalIssues,
      pendingIssues
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'citizen' }),
      User.countDocuments({ role: 'official' }),
      User.countDocuments({ role: 'moderator' }),
      User.countDocuments({ role: 'admin' }),
      Issue.countDocuments(),
      Issue.countDocuments({ status: { $in: ['reported', 'under-review', 'assigned', 'in-progress'] } })
    ]);

    console.log('✅ Live DB Counts:');
    console.log(`  - Total Registered Users: ${totalRegisteredUsers}`);
    console.log(`  - Total Citizens: ${totalCitizens}`);
    console.log(`  - Total Officials: ${totalOfficials}`);
    console.log(`  - Total Moderators: ${totalModerators}`);
    console.log(`  - Total Admins: ${totalAdmins}`);
    console.log(`  - Total Issues Reported: ${totalIssues}`);
    console.log(`  - Pending Issues: ${pendingIssues}`);

    await mongoose.disconnect();
    console.log('\n✅ Verification complete.');
  } catch (err) {
    console.error('❌ Verification failed:', err);
    process.exit(1);
  }
};

runVerification();
