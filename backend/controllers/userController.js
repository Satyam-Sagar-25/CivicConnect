import User from '../models/User.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// GET /api/users/me
export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, data: user });
});

// PUT /api/users/me
export const updateMe = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'avatar', 'location'];
  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.json({ success: true, data: user });
});

// GET /api/users/leaderboard
export const getLeaderboard = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const role = req.query.role;
  const search = req.query.search;
  let sortBy = req.query.sortBy || 'communityScore';

  const allowedSorts = ['communityScore', 'issuesReported', 'issuesResolved', 'eventsJoined'];
  if (!allowedSorts.includes(sortBy)) {
    sortBy = 'communityScore';
  }

  const query = {};
  if (role && role !== 'all') {
    query.role = role;
  }
  if (search) {
    query.name = { $regex: search, $options: 'i' };
  }

  const sort = {};
  sort[sortBy] = -1;

  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .select('name email avatar role communityScore issuesReported issuesResolved eventsJoined badges');

  const leaderboard = users.map((user, index) => ({
    user,
    rank: skip + index + 1,
    points: user.communityScore,
  }));

  res.json({
    success: true,
    data: leaderboard,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit)
    }
  });
});

// GET /api/users/:id
export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('-firebaseUid');

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  res.json({ success: true, data: user });
});
