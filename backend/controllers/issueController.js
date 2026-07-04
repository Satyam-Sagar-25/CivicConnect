import mongoose from 'mongoose';
import Issue from '../models/Issue.js';
import Comment from '../models/Comment.js';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { uploadToCloudinary } from '../middleware/upload.js';
import { createNotification, notifyIssueSupporters, awardBadge } from '../services/notificationService.js';
import { getCategoryFromDepartment } from './officialController.js';

// POST /api/issues
export const createIssue = asyncHandler(async (req, res) => {
  const { title, description, category, severity, location, coordinates, aiAnalysis, image, anonymous } = req.body;

  let parsedCoordinates;
  if (coordinates) {
    try {
      parsedCoordinates = typeof coordinates === 'string' ? JSON.parse(coordinates) : coordinates;
    } catch (e) {
      console.error('Error parsing coordinates:', e);
    }
  }

  let parsedAiAnalysis;
  if (aiAnalysis) {
    try {
      parsedAiAnalysis = typeof aiAnalysis === 'string' ? JSON.parse(aiAnalysis) : aiAnalysis;
    } catch (e) {
      console.error('Error parsing aiAnalysis:', e);
    }
  }

  const issueData = {
    title,
    description: description || 'Issue reported via CivicConnect.',
    category,
    severity: severity || 'medium',
    location,
    reportedBy: req.user._id,
    aiAnalysis: parsedAiAnalysis || undefined,
    anonymous: anonymous === 'true' || anonymous === true,
  };

  if (parsedCoordinates) {
    issueData.coordinates = {
      type: 'Point',
      coordinates: [parsedCoordinates.lng, parsedCoordinates.lat],
    };
  }

  // Handle image - either from file upload or base64
  if (req.file) {
    issueData.image = await uploadToCloudinary(req.file.buffer, 'civicconnect/issues');
  } else if (image) {
    issueData.image = image;
  }

  const issue = await Issue.create(issueData);

  // Update user stats
  await User.findByIdAndUpdate(req.user._id, {
    $inc: { issuesReported: 1, communityScore: 10 },
  });

  // Check for badge
  const user = await User.findById(req.user._id);
  if (user.issuesReported >= 5 && !user.badges.find((b) => b.name === 'Active Reporter')) {
    await awardBadge(user, 'Active Reporter', 'trophy', '#f59e0b');
  }
  if (user.issuesReported >= 10 && !user.badges.find((b) => b.name === 'Top Reporter')) {
    await awardBadge(user, 'Top Reporter', 'trophy', '#f59e0b');
  }

  const populated = await Issue.findById(issue._id).populate('reportedBy', 'name avatar email');

  res.status(201).json({ success: true, data: populated });
});

// GET /api/issues
export const getIssues = asyncHandler(async (req, res) => {
  const { status, category, severity, page = 1, limit = 20, sort = '-createdAt', search } = req.query;

  const filter = {};
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (severity) filter.severity = severity;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Issue.countDocuments(filter);

  const issues = await Issue.find(filter)
    .populate('reportedBy', 'name avatar email')
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit));

  const mappedIssues = issues.map((issue) => {
    const issueObj = issue.toObject();
    if (issueObj.anonymous) {
      const isOwner = req.user && issueObj.reportedBy && (issueObj.reportedBy._id || issueObj.reportedBy).toString() === req.user._id.toString();
      const isOfficialOrAdmin = req.user && (req.user.role === 'official' || req.user.role === 'admin');
      if (!isOwner && !isOfficialOrAdmin) {
        issueObj.reportedBy = {
          _id: issueObj.reportedBy?._id || issueObj.reportedBy,
          name: 'Anonymous Citizen',
          avatar: '/images/avatar-default.jpg',
          communityScore: 0,
          email: '',
        };
      }
    }
    return issueObj;
  });

  res.json({
    success: true,
    data: mappedIssues,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit)),
    },
  });
});

// GET /api/issues/nearby
export const getNearbyIssues = asyncHandler(async (req, res) => {
  const { lat, lng, radius = 5000 } = req.query; // radius in meters

  const issues = await Issue.find({
    coordinates: {
      $near: {
        $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
        $maxDistance: parseInt(radius),
      },
    },
  })
    .populate('reportedBy', 'name avatar')
    .limit(50);

  const mappedIssues = issues.map((issue) => {
    const issueObj = issue.toObject();
    if (issueObj.anonymous) {
      const isOwner = req.user && issueObj.reportedBy && (issueObj.reportedBy._id || issueObj.reportedBy).toString() === req.user._id.toString();
      const isOfficialOrAdmin = req.user && (req.user.role === 'official' || req.user.role === 'admin');
      if (!isOwner && !isOfficialOrAdmin) {
        issueObj.reportedBy = {
          _id: issueObj.reportedBy?._id || issueObj.reportedBy,
          name: 'Anonymous Citizen',
          avatar: '/images/avatar-default.jpg',
          communityScore: 0,
        };
      }
    }
    return issueObj;
  });

  res.json({ success: true, data: mappedIssues });
});

// GET /api/issues/:id
export const getIssueById = asyncHandler(async (req, res) => {
  const paramId = req.params.id;
  
  // Build $or conditions, only including _id if param is a valid ObjectId
  const orConditions = [
    { issueNumber: paramId },
    { issueNumber: `#${paramId}` },
  ];
  
  if (mongoose.Types.ObjectId.isValid(paramId)) {
    orConditions.unshift({ _id: paramId });
  }
  
  const issue = await Issue.findOne({ $or: orConditions })
    .populate('reportedBy', 'name avatar email communityScore')
    .populate('assignedTo', 'name avatar department')
    .populate('supporters', 'name avatar');

  if (!issue) {
    return res.status(404).json({ success: false, message: 'Issue not found' });
  }

  // Get comments
  const comments = await Comment.find({ issue: issue._id })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 });

  const issueObj = issue.toObject();
  if (issueObj.anonymous) {
    const isOwner = req.user && issueObj.reportedBy && (issueObj.reportedBy._id || issueObj.reportedBy).toString() === req.user._id.toString();
    const isOfficialOrAdmin = req.user && (req.user.role === 'official' || req.user.role === 'admin');
    if (!isOwner && !isOfficialOrAdmin) {
      issueObj.reportedBy = {
        _id: issueObj.reportedBy?._id || issueObj.reportedBy,
        name: 'Anonymous Citizen',
        avatar: '/images/avatar-default.jpg',
        communityScore: 0,
        email: '',
      };
    }
  }

  res.json({
    success: true,
    data: { ...issueObj, comments },
  });
});

// PUT /api/issues/:id
export const updateIssue = asyncHandler(async (req, res) => {
  const issue = await Issue.findById(req.params.id);
  if (!issue) {
    return res.status(404).json({ success: false, message: 'Issue not found' });
  }

  // Only owner, assigned official, or admin can update
  const isOwner = issue.reportedBy.toString() === req.user._id.toString();
  const isAssigned = issue.assignedTo?.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  const isOfficial = req.user.role === 'official';

  if (!isOwner && !isAssigned && !isAdmin && !isOfficial) {
    return res.status(403).json({ success: false, message: 'Not authorized to update this issue' });
  }

  // Enforce department/category boundaries for Municipal Officials
  if (isOfficial && !isAdmin && !isAssigned) {
    const officialDept = req.user.department;
    const officialDeptCategory = getCategoryFromDepartment(officialDept);
    
    const issueDept = issue.department;
    const issueCategory = issue.category;

    const matchesDept = (officialDept && (officialDept === issueDept || officialDeptCategory === issueCategory || officialDeptCategory === issueDept));
    if (!matchesDept) {
      return res.status(403).json({ success: false, message: 'Not authorized to update issues outside your assigned department.' });
    }
  }

  // Citizens can only edit reports BEFORE assignment
  const isCitizen = req.user.role === 'citizen';
  if (isCitizen && isOwner) {
    if (issue.assignedTo || issue.status !== 'reported') {
      return res.status(403).json({
        success: false,
        message: 'Cannot modify issue report after it has been assigned or progressed.'
      });
    }
  }

  const allowedFields = isOwner && !isAdmin && !isOfficial
    ? ['title', 'description', 'category', 'severity', 'location']
    : ['title', 'description', 'category', 'severity', 'location', 'status', 'assignedTo', 'department'];

  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  // If status changed, notify supporters
  if (updates.status && updates.status !== issue.status) {
    const statusMessage = `Issue status changed to ${updates.status}`;
    await notifyIssueSupporters(issue, statusMessage);

    // If resolved, increment reporter's resolved count
    if (updates.status === 'resolved') {
      await User.findByIdAndUpdate(issue.reportedBy, {
        $inc: { issuesResolved: 1, communityScore: 20 },
      });
    }
  }

  const updated = await Issue.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  }).populate('reportedBy', 'name avatar email');

  res.json({ success: true, data: updated });
});

// DELETE /api/issues/:id
export const deleteIssue = asyncHandler(async (req, res) => {
  const issue = await Issue.findById(req.params.id);
  if (!issue) {
    return res.status(404).json({ success: false, message: 'Issue not found' });
  }

  const isOwner = issue.reportedBy.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  const isModerator = req.user.role === 'moderator';
  if (!isOwner && !isAdmin && !isModerator) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  // Citizens can only delete reports BEFORE assignment
  const isCitizen = req.user.role === 'citizen';
  if (isCitizen && isOwner) {
    if (issue.assignedTo || issue.status !== 'reported') {
      return res.status(403).json({
        success: false,
        message: 'Cannot delete issue report after it has been assigned or progressed.'
      });
    }
  }

  await Issue.findByIdAndDelete(req.params.id);
  await Comment.deleteMany({ issue: req.params.id });

  res.json({ success: true, message: 'Issue deleted' });
});

// POST /api/issues/:id/support
export const toggleSupport = asyncHandler(async (req, res) => {
  const issue = await Issue.findById(req.params.id);
  if (!issue) {
    return res.status(404).json({ success: false, message: 'Issue not found' });
  }

  const userId = req.user._id;
  const idx = issue.supporters.findIndex(id => id.toString() === userId.toString());

  if (idx > -1) {
    issue.supporters.splice(idx, 1);
    issue.votes = Math.max(0, issue.votes - 1);
  } else {
    issue.supporters.push(userId);
    issue.votes += 1;

    // Notify issue reporter
    if (issue.reportedBy.toString() !== userId.toString()) {
      await createNotification({
        userId: issue.reportedBy,
        type: 'issue',
        title: 'New Supporter',
        message: `${req.user.name} supported your issue: ${issue.title}`,
        link: `/issues/${issue.issueNumber}`,
      });
    }
  }

  await issue.save();
  res.json({
    success: true,
    data: { supported: idx === -1, votes: issue.votes, supporters: issue.supporters.length },
  });
});

// POST /api/issues/:id/comment
export const addComment = asyncHandler(async (req, res) => {
  const issue = await Issue.findById(req.params.id);
  if (!issue) {
    return res.status(404).json({ success: false, message: 'Issue not found' });
  }

  const comment = await Comment.create({
    content: req.body.content,
    user: req.user._id,
    issue: issue._id,
  });

  // Notify issue reporter
  if (issue.reportedBy.toString() !== req.user._id.toString()) {
    await createNotification({
      userId: issue.reportedBy,
      type: 'comment',
      title: `${req.user.name} commented`,
      message: `Commented on your issue: ${issue.title}`,
      link: `/issues/${issue.issueNumber}`,
    });
  }

  // Increment community score
  await User.findByIdAndUpdate(req.user._id, { $inc: { communityScore: 2 } });

  const populated = await Comment.findById(comment._id).populate('user', 'name avatar');
  res.status(201).json({ success: true, data: populated });
});

// POST /api/issues/:id/update - Add official update
export const addOfficialUpdate = asyncHandler(async (req, res) => {
  const issue = await Issue.findById(req.params.id);
  if (!issue) {
    return res.status(404).json({ success: false, message: 'Issue not found' });
  }

  const isAssigned = issue.assignedTo?.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  const isOfficial = req.user.role === 'official';

  if (!isAdmin && !isOfficial) {
    return res.status(403).json({ success: false, message: 'Not authorized. Official/Admin role required.' });
  }

  if (isOfficial && !isAdmin && !isAssigned) {
    const officialDept = req.user.department;
    const officialDeptCategory = getCategoryFromDepartment(officialDept);
    
    const issueDept = issue.department;
    const issueCategory = issue.category;

    const matchesDept = (officialDept && (officialDept === issueDept || officialDeptCategory === issueCategory || officialDeptCategory === issueDept));
    if (!matchesDept) {
      return res.status(403).json({ success: false, message: 'Not authorized to add official updates to issues outside your assigned department.' });
    }
  }

  issue.updates.push({
    content: req.body.content,
    official: true,
    createdBy: req.user._id,
  });

  await issue.save();
  await notifyIssueSupporters(issue, req.body.content);

  res.json({ success: true, data: issue });
});

// POST /api/issues/:id/verify - Verify issue reported (Community Moderator or Admin only)
export const verifyIssue = asyncHandler(async (req, res) => {
  const issue = await Issue.findById(req.params.id);
  if (!issue) {
    return res.status(404).json({ success: false, message: 'Issue not found' });
  }

  if (issue.verified) {
    return res.status(400).json({ success: false, message: 'Issue is already verified' });
  }

  issue.verified = true;
  await issue.save();

  // Award points to reporter (+15 score)
  await User.findByIdAndUpdate(issue.reportedBy, {
    $inc: { communityScore: 15 }
  });

  // Create a notification for the reporter
  await createNotification({
    userId: issue.reportedBy,
    type: 'issue',
    title: 'Issue Verified!',
    message: `Your reported issue "${issue.title}" has been verified by a community moderator.`,
    link: `/issues/${issue.issueNumber || issue._id}`,
  });

  // Check for badge check
  const reporter = await User.findById(issue.reportedBy);
  const verifiedCount = await Issue.countDocuments({ reportedBy: issue.reportedBy, verified: true });
  if (verifiedCount >= 3 && reporter && !reporter.badges.find(b => b.name === 'Verified Citizen')) {
    await awardBadge(reporter, 'Verified Citizen', 'shield', '#10b981');
  }

  res.json({ success: true, data: issue });
});
