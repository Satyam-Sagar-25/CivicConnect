import Discussion from '../models/Discussion.js';
import Comment from '../models/Comment.js';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { uploadToCloudinary } from '../middleware/upload.js';

// POST /api/discussions
export const createDiscussion = asyncHandler(async (req, res) => {
  const { title, content, category, coverImage } = req.body;

  // Handle image — either from file upload or from body
  let finalCoverImage = '';
  if (req.file) {
    finalCoverImage = await uploadToCloudinary(req.file.buffer, 'civicconnect/discussions');
  } else if (coverImage) {
    finalCoverImage = coverImage;
  }

  const discussion = await Discussion.create({
    title,
    content,
    category,
    coverImage: finalCoverImage,
    author: req.user._id,
  });

  await User.findByIdAndUpdate(req.user._id, { $inc: { communityScore: 5 } });

  const populated = await Discussion.findById(discussion._id).populate('author', 'name avatar');
  res.status(201).json({ success: true, data: populated });
});

// GET /api/discussions
export const getDiscussions = asyncHandler(async (req, res) => {
  const { category, trending, page = 1, limit = 20, sort = '-createdAt' } = req.query;

  const filter = {};
  if (category) filter.category = category;
  if (trending === 'true') filter.trending = true;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Discussion.countDocuments(filter);

  const discussions = await Discussion.find(filter)
    .populate('author', 'name avatar communityScore')
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit));

  res.json({
    success: true,
    data: discussions,
    pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
  });
});

// GET /api/discussions/:id
export const getDiscussionById = asyncHandler(async (req, res) => {
  const discussion = await Discussion.findByIdAndUpdate(
    req.params.id,
    { $inc: { views: 1 } },
    { new: true }
  ).populate('author', 'name avatar communityScore');

  if (!discussion) {
    return res.status(404).json({ success: false, message: 'Discussion not found' });
  }

  const comments = await Comment.find({ discussion: discussion._id })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: { ...discussion.toObject(), comments } });
});

// POST /api/discussions/:id/like
export const toggleLike = asyncHandler(async (req, res) => {
  const discussion = await Discussion.findById(req.params.id);
  if (!discussion) {
    return res.status(404).json({ success: false, message: 'Discussion not found' });
  }

  const userId = req.user._id;
  const idx = discussion.likedBy.findIndex(id => id.toString() === userId.toString());

  if (idx > -1) {
    discussion.likedBy.splice(idx, 1);
    discussion.likes = Math.max(0, discussion.likes - 1);
  } else {
    discussion.likedBy.push(userId);
    discussion.likes += 1;
  }

  // Update trending status
  discussion.trending = discussion.likes >= 50;
  await discussion.save();

  res.json({
    success: true,
    data: { liked: idx === -1, likes: discussion.likes },
  });
});

// POST /api/discussions/:id/comment
export const addComment = asyncHandler(async (req, res) => {
  const discussion = await Discussion.findById(req.params.id);
  if (!discussion) {
    return res.status(404).json({ success: false, message: 'Discussion not found' });
  }

  const comment = await Comment.create({
    content: req.body.content,
    user: req.user._id,
    discussion: discussion._id,
    parentId: req.body.parentId || null,
  });

  discussion.replies += 1;
  await discussion.save();

  const populated = await Comment.findById(comment._id).populate('user', 'name avatar');
  res.status(201).json({ success: true, data: populated });
});

// DELETE /api/discussions/:id
export const deleteDiscussion = asyncHandler(async (req, res) => {
  const discussion = await Discussion.findById(req.params.id);
  if (!discussion) {
    return res.status(404).json({ success: false, message: 'Discussion not found' });
  }

  const isOwner = discussion.author.toString() === req.user._id.toString();
  const isModerator = req.user.role === 'moderator';
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isModerator && !isAdmin) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  await Discussion.findByIdAndDelete(req.params.id);
  await Comment.deleteMany({ discussion: req.params.id });

  res.json({ success: true, message: 'Discussion deleted' });
});

// DELETE /api/discussions/:discussionId/comments/:commentId - Delete comment on discussion
export const deleteComment = asyncHandler(async (req, res) => {
  const { discussionId, commentId } = req.params;
  const comment = await Comment.findById(commentId);
  if (!comment) {
    return res.status(404).json({ success: false, message: 'Comment not found' });
  }

  const isOwner = comment.user.toString() === req.user._id.toString();
  const isModerator = req.user.role === 'moderator';
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isModerator && !isAdmin) {
    return res.status(403).json({ success: false, message: 'Not authorized to delete this comment' });
  }

  // Delete child replies and decrement total count accordingly
  const childReplies = await Comment.find({ parentId: commentId });
  const childCount = childReplies.length;
  await Comment.deleteMany({ parentId: commentId });
  await Comment.findByIdAndDelete(commentId);

  // Decrement discussion replies count
  await Discussion.findByIdAndUpdate(discussionId, { $inc: { replies: -(1 + childCount) } });

  res.json({ success: true, message: 'Comment deleted' });
});

// PUT /api/discussions/:discussionId/comments/:commentId - Edit comment content
export const updateComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const { content } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ success: false, message: 'Content is required' });
  }

  const comment = await Comment.findById(commentId);
  if (!comment) {
    return res.status(404).json({ success: false, message: 'Comment not found' });
  }

  const isOwner = comment.user.toString() === req.user._id.toString();
  if (!isOwner) {
    return res.status(403).json({ success: false, message: 'Not authorized to edit this comment' });
  }

  comment.content = content;
  await comment.save();

  const populated = await Comment.findById(comment._id).populate('user', 'name avatar');
  res.json({ success: true, data: populated });
});
