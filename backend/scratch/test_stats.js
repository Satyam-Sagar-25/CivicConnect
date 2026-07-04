import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Issue from '../models/Issue.js';
import User from '../models/User.js';

dotenv.config();

const runTest = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/civicconnect';
    console.log('Connecting to database:', uri);
    await mongoose.connect(uri);
    console.log('Connected to database.');

    // Find official user
    const user = await User.findOne({ role: 'official' });
    if (!user) {
      console.log('No official user found, fallback to first user');
    }
    const officialUser = user || await User.findOne({});
    console.log(`Using official: ${officialUser.name} (${officialUser.role}) - ${officialUser.department}`);

    const department = officialUser.department || 'Roads';

    // Build base query similar to controller
    const baseQuery = {
      $or: [
        { department: department },
        { category: department },
        { assignedTo: officialUser._id }
      ]
    };

    // 1. Basic counts
    const [assigned, inProgress, resolved] = await Promise.all([
      Issue.countDocuments({ ...baseQuery, status: { $in: ['reported', 'under-review', 'assigned'] } }),
      Issue.countDocuments({ ...baseQuery, status: 'in-progress' }),
      Issue.countDocuments({ ...baseQuery, status: 'resolved' }),
    ]);

    console.log('Counts:', { assigned, inProgress, resolved });

    // 2. Avg Resolution Time
    const resolvedIssues = await Issue.find({ ...baseQuery, status: 'resolved' });
    let avgResolutionTime = 0;
    if (resolvedIssues.length > 0) {
      const totalTime = resolvedIssues.reduce((sum, issue) => {
        const duration = (issue.updatedAt - issue.createdAt) / (1000 * 60 * 60); // in hours
        return sum + duration;
      }, 0);
      avgResolutionTime = parseFloat((totalTime / resolvedIssues.length).toFixed(1));
    }
    console.log('Avg Resolution Time:', avgResolutionTime, 'hours');

    // 3. Category Stats
    const catStats = await Issue.aggregate([
      { $match: baseQuery },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    const categoryColors = {
      Roads: '#3b82f6', Sanitation: '#10b981', Electricity: '#f59e0b',
      Drainage: '#8b5cf6', 'Water Supply': '#06b6d4', Parks: '#84cc16',
      Safety: '#ef4444', Others: '#6b7280'
    };
    const categoryStats = catStats.map(item => ({
      name: item._id,
      value: item.count,
      color: categoryColors[item._id] || '#6b7280'
    }));
    console.log('Category Stats:', categoryStats);

    // 4. Weekly Data
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      last7Days.push(d);
    }
    const weeklyData = await Promise.all(last7Days.map(async (date) => {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      const dayName = dayNames[date.getDay()];

      const [assignedCount, resolvedCount] = await Promise.all([
        Issue.countDocuments({
          ...baseQuery,
          createdAt: { $gte: startOfDay, $lte: endOfDay }
        }),
        Issue.countDocuments({
          ...baseQuery,
          status: 'resolved',
          updatedAt: { $gte: startOfDay, $lte: endOfDay }
        })
      ]);

      return {
        day: dayName,
        assigned: assignedCount,
        resolved: resolvedCount
      };
    }));
    console.log('Weekly Data:', weeklyData);

    // 5. Recent Activity
    const recentIssues = await Issue.find(baseQuery)
      .populate('assignedTo', 'name avatar')
      .sort('-updatedAt')
      .limit(5);

    const recentActivity = recentIssues.map(issue => {
      let text = `Issue ${issue.issueNumber || issue._id.toString().slice(-6)} was updated`;
      if (issue.status === 'resolved') {
        text = `Issue "${issue.title}" was resolved`;
      } else if (issue.status === 'in-progress') {
        text = `Work started on "${issue.title}"`;
      } else if (issue.status === 'under-review') {
        text = `Issue "${issue.title}" is under review`;
      } else if (issue.assignedTo) {
        text = `Issue "${issue.title}" assigned to ${issue.assignedTo.name}`;
      } else {
        text = `New issue reported: "${issue.title}"`;
      }
      return {
        id: issue._id,
        text,
        time: issue.updatedAt,
        status: issue.status
      };
    });
    console.log('Recent Activity:', recentActivity);

    // 6. Official Updates
    const issuesWithUpdates = await Issue.find({
      ...baseQuery,
      'updates.0': { $exists: true }
    })
    .populate('updates.createdBy', 'name avatar')
    .select('title issueNumber updates')
    .limit(5);

    const allUpdates = [];
    issuesWithUpdates.forEach(issue => {
      issue.updates.forEach(upd => {
        allUpdates.push({
          _id: upd._id,
          issueId: issue._id,
          issueNumber: issue.issueNumber,
          issueTitle: issue.title,
          content: upd.content,
          official: upd.official,
          createdBy: upd.createdBy,
          createdAt: upd.createdAt
        });
      });
    });
    allUpdates.sort((a, b) => b.createdAt - a.createdAt);
    const officialUpdates = allUpdates.slice(0, 5);
    console.log('Official Updates:', officialUpdates);

    await mongoose.disconnect();
    console.log('Disconnected.');
  } catch (error) {
    console.error('Test error:', error);
    process.exit(1);
  }
};

runTest();
