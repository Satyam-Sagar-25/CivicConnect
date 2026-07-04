import mongoose from 'mongoose';

const discussionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: 300,
  },
  content: {
    type: String,
    required: [true, 'Content is required'],
    maxlength: 5000,
  },
  coverImage: {
    type: String,
    default: '',
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['Roads', 'Sanitation', 'Water', 'Electricity', 'Parks', 'Infrastructure', 'Development', 'Safety', 'Environment', 'Health', 'Education', 'Others'],
  },
  likes: {
    type: Number,
    default: 0,
  },
  likedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  replies: {
    type: Number,
    default: 0,
  },
  views: {
    type: Number,
    default: 0,
  },
  trending: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

discussionSchema.virtual('comments', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'discussion',
});

discussionSchema.index({ category: 1 });
discussionSchema.index({ trending: -1, likes: -1 });
discussionSchema.index({ createdAt: -1 });

const Discussion = mongoose.model('Discussion', discussionSchema);
export default Discussion;
