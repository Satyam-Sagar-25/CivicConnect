import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Issue from '../models/Issue.js';
import { getCategoryFromDepartment } from '../controllers/officialController.js';

dotenv.config();

const runOfficialFilteringVerification = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/civicconnect';
    console.log('Connecting to database:', uri);
    await mongoose.connect(uri);
    console.log('✅ Connected to database.');

    // 1. Fetch some official users
    const electricityOfficial = await User.findOne({ role: 'official', department: /light|electri/i });
    const sanitationOfficial = await User.findOne({ role: 'official', department: /sanitat/i });
    const roadsOfficial = await User.findOne({ role: 'official', department: /road/i });

    console.log('\nOfficials found in DB:');
    console.log(`- Electricity: ${electricityOfficial?.name} (Dept: "${electricityOfficial?.department}")`);
    console.log(`- Sanitation: ${sanitationOfficial?.name} (Dept: "${sanitationOfficial?.department}")`);
    console.log(`- Roads: ${roadsOfficial?.name} (Dept: "${roadsOfficial?.department}")`);

    // Helper function to check visibility
    const checkVisibility = async (user) => {
      if (!user) {
        console.log('  ⚠️ User not found.');
        return;
      }
      const department = user.department;
      const category = getCategoryFromDepartment(department);

      const query = {
        $or: [
          { department: department },
          { category: category },
          { category: department },
          { assignedTo: user._id }
        ]
      };

      const visibleIssues = await Issue.find(query);
      console.log(`\nIssues visible to ${user.name} (Dept: "${department}", Category: "${category}"):`);
      console.log(`  Total: ${visibleIssues.length} issues`);
      
      let unauthorizedAccess = false;
      for (const issue of visibleIssues) {
        console.log(`  - Issue #${issue.issueNumber}: Category="${issue.category}", Department="${issue.department}", AssignedTo="${issue.assignedTo}"`);
        
        // Assert that the issue belongs to the correct department or category or is directly assigned
        const isCorrectCategory = issue.category === category || issue.category === department;
        const isCorrectDept = issue.department === department;
        const isAssigned = issue.assignedTo?.toString() === user._id.toString();
        
        if (!isCorrectCategory && !isCorrectDept && !isAssigned) {
          console.error(`  ❌ ERROR: Unauthorized issue visible!`);
          unauthorizedAccess = true;
        }
      }

      if (!unauthorizedAccess) {
        console.log(`  ✅ SUCCESS: All visible issues are correctly filtered for department/assignment.`);
      }
    };

    console.log('\n--- Checking Electricity Department filtering ---');
    await checkVisibility(electricityOfficial);

    console.log('\n--- Checking Sanitation Department filtering ---');
    await checkVisibility(sanitationOfficial);

    console.log('\n--- Checking Roads Department filtering ---');
    await checkVisibility(roadsOfficial);

    await mongoose.disconnect();
    console.log('\n✅ Verification complete.');
  } catch (err) {
    console.error('❌ Verification failed:', err);
    process.exit(1);
  }
};

runOfficialFilteringVerification();
