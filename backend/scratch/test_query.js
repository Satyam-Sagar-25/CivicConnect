import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Issue from '../models/Issue.js';
import { getCategoryFromDepartment } from '../controllers/officialController.js';

dotenv.config();

const run = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/civicconnect';
  await mongoose.connect(uri);

  const admin = await User.findOne({ role: 'admin' });
  const officialElec = await User.findOne({ email: 'electricity.dept@email.com' });
  const officialRoads = await User.findOne({ email: 'roads.dept@email.com' });
  const newOfficial = await User.findOne({ email: 'municipalbabu@gmail.com' });

  const testUserQuery = async (user) => {
    if (!user) {
      console.log("User not found!");
      return;
    }
    const department = user.department;
    const category = getCategoryFromDepartment(department);

    let query = {};
    if (department) {
      query = {
        $or: [
          { department: department },
          { category: category },
          { category: department },
          { assignedTo: user._id }
        ]
      };
    } else {
      query = { assignedTo: user._id };
    }

    const issues = await Issue.find(query);
    console.log(`User: ${user.name} (${user.role}), Dept: ${user.department}`);
    console.log(`Query: ${JSON.stringify(query)}`);
    console.log(`Matched Issues Count: ${issues.length}`);
    issues.forEach(i => {
      console.log(`  - Issue: ${i.issueNumber}, Title: ${i.title}, Category: ${i.category}, Dept: ${i.department}, AssignedTo: ${i.assignedTo}`);
    });
    console.log("");
  };

  await testUserQuery(admin);
  await testUserQuery(officialElec);
  await testUserQuery(officialRoads);
  await testUserQuery(newOfficial);

  process.exit(0);
};

run().catch(err => {
  console.error(err);
  process.exit(1);
});
