import Issue from '../models/Issue.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Helper to map department names to issue category enums
export const getCategoryFromDepartment = (deptName) => {
  if (!deptName) return null;
  const name = deptName.toLowerCase();
  if (name.includes('road') || name.includes('pothole') || name.includes('infrastructure')) return 'Roads';
  if (name.includes('sanitat') || name.includes('waste')) return 'Sanitation';
  if (name.includes('electri') || name.includes('light') || name.includes('power')) return 'Electricity';
  if (name.includes('drain') || name.includes('sew')) return 'Drainage';
  if (name.includes('water') || name.includes('pipe')) return 'Water Supply';
  if (name.includes('park') || name.includes('space') || name.includes('recreat')) return 'Parks';
  if (name.includes('safet') || name.includes('traffic') || name.includes('police')) return 'Safety';
  return 'Others'; // Fallback to Others category
};

// GET /api/official/assigned - Get all issues assigned to the official's department or to them specifically
export const getAssignedIssues = asyncHandler(async (req, res) => {
  const department = req.user.department;
  const category = getCategoryFromDepartment(department);

  let query = {};
  if (req.user.role === 'admin') {
    // Admin has access to view all issues in the system
    query = {};
  } else if (department) {
    query = {
      $or: [
        { department: department },
        { category: category },
        { category: department },
        { assignedTo: req.user._id }
      ]
    };
  } else {
    // If official has no assigned department, only display issues explicitly assigned to them
    query = { assignedTo: req.user._id };
  }

  const issues = await Issue.find(query)
    .populate('reportedBy', 'name avatar email')
    .populate('assignedTo', 'name avatar')
    .sort('-createdAt');

  res.json({
    success: true,
    data: issues,
  });
});

// GET /api/official/stats - Get official department stats
export const getOfficialStats = asyncHandler(async (req, res) => {
  const department = req.user.department;
  const category = getCategoryFromDepartment(department);

  let baseQuery = {};
  if (req.user.role === 'admin') {
    // Admin statistics aggregation covers all issues
    baseQuery = {};
  } else if (department) {
    baseQuery = {
      $or: [
        { department: department },
        { category: category },
        { category: department },
        { assignedTo: req.user._id }
      ]
    };
  } else {
    baseQuery = { assignedTo: req.user._id };
  }

  // 1. Basic status counts
  const [assigned, inProgress, resolved] = await Promise.all([
    Issue.countDocuments({ ...baseQuery, status: { $in: ['reported', 'under-review', 'assigned'] } }),
    Issue.countDocuments({ ...baseQuery, status: 'in-progress' }),
    Issue.countDocuments({ ...baseQuery, status: 'resolved' }),
  ]);

  // 2. Average Resolution Time (in hours)
  const resolvedIssues = await Issue.find({ ...baseQuery, status: 'resolved' });
  let avgResolutionTime = 0;
  if (resolvedIssues.length > 0) {
    const totalTime = resolvedIssues.reduce((sum, issue) => {
      const duration = (issue.updatedAt - issue.createdAt) / (1000 * 60 * 60); // in hours
      return sum + duration;
    }, 0);
    avgResolutionTime = parseFloat((totalTime / resolvedIssues.length).toFixed(1));
  }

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

  // 4. Weekly Performance (Last 7 Days)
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

  const avgRating = 4.6; // Mock rating fallback

  res.json({
    success: true,
    data: {
      assigned,
      inProgress,
      resolved,
      avgRating,
      avgResolutionTime,
      categoryStats,
      weeklyData,
      recentActivity,
      officialUpdates,
      resolutionRate: assigned + inProgress + resolved > 0 
        ? Math.round((resolved / (assigned + inProgress + resolved)) * 100) 
        : 100
    }
  });
});
