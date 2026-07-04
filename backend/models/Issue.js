import mongoose from 'mongoose';

const updateSchema = new mongoose.Schema({
  content: { type: String, required: true },
  official: { type: Boolean, default: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const issueSchema = new mongoose.Schema({
  issueNumber: {
    type: String,
    unique: true,
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: 200,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: 2000,
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Roads', 'Sanitation', 'Electricity', 'Water Supply', 'Drainage', 'Parks', 'Safety', 'Others'],
  },
  status: {
    type: String,
    enum: ['reported', 'under-review', 'assigned', 'in-progress', 'resolved', 'closed', 'rejected'],
    default: 'reported',
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium',
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
  },
  coordinates: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      default: [77.209, 28.6139],
    },
  },
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  image: {
    type: String,
    default: '',
  },
  anonymous: {
    type: Boolean,
    default: false,
  },
  verified: {
    type: Boolean,
    default: false,
  },
  supporters: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  votes: {
    type: Number,
    default: 0,
  },
  aiAnalysis: {
    detectedIssue: String,
    confidence: Number,
    suggestedCategory: String,
    suggestedSeverity: String,
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  department: {
    type: String,
    default: null,
  },
  updates: [updateSchema],
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Auto-generate issue number before save
issueSchema.pre('save', async function (next) {
  if (!this.issueNumber) {
    try {
      // Find the issue with the highest issueNumber to determine the next in sequence
      const lastIssue = await mongoose.model('Issue').findOne({}, {}, { sort: { issueNumber: -1 } });
      let nextNum = 23401;
      
      if (lastIssue && lastIssue.issueNumber) {
        const match = lastIssue.issueNumber.match(/\d+/);
        if (match) {
          nextNum = parseInt(match[0], 10) + 1;
        }
      }
      
      this.issueNumber = `#${nextNum}`;
    } catch (err) {
      console.error('Error auto-generating issue number:', err);
      // Fallback to random/timestamp-based number if query fails
      this.issueNumber = `#${23400 + Math.floor(Math.random() * 10000)}`;
    }
  }
  next();
});

// Virtual for supporter count
issueSchema.virtual('supporterCount').get(function () {
  return this.supporters?.length || 0;
});

// Virtual for comment count (from Comment collection)
issueSchema.virtual('comments', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'issue',
});

issueSchema.index({ coordinates: '2dsphere' });
issueSchema.index({ status: 1 });
issueSchema.index({ category: 1 });
issueSchema.index({ reportedBy: 1 });
issueSchema.index({ severity: 1 });
issueSchema.index({ createdAt: -1 });

const Issue = mongoose.model('Issue', issueSchema);
export default Issue;
