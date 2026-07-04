import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  icon: { type: String, default: 'trophy' },
  color: { type: String, default: '#f59e0b' },
  earnedAt: { type: Date, default: Date.now },
}, { _id: true });

const userSchema = new mongoose.Schema({
  firebaseUid: {
    type: String,
    unique: true,
    sparse: true,
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: 100,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  avatar: {
    type: String,
    default: '/images/avatar-default.jpg',
  },
  role: {
    type: String,
    enum: ['citizen', 'official', 'moderator', 'admin'],
    default: 'citizen',
  },
  department: {
    type: String,
    default: null,
  },
  communityScore: {
    type: Number,
    default: 0,
  },
  issuesReported: {
    type: Number,
    default: 0,
  },
  issuesResolved: {
    type: Number,
    default: 0,
  },
  eventsJoined: {
    type: Number,
    default: 0,
  },
  badges: [badgeSchema],
  location: {
    type: String,
    default: '',
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

userSchema.virtual('joinDate').get(function () {
  return this.createdAt?.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
});

userSchema.index({ role: 1 });
userSchema.index({ communityScore: -1 });

const User = mongoose.model('User', userSchema);
export default User;
