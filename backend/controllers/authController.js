import User from '../models/User.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// POST /api/auth/register - Create user in DB after Firebase signup
export const register = asyncHandler(async (req, res) => {
  const { firebaseUid, name, email, avatar, role, department } = req.body;

  // Check if user already exists by firebaseUid
  let user = await User.findOne({ firebaseUid });
  if (user) {
    // User was already auto-created by the auth middleware (race condition)
    // Update it with the requested name, avatar, role, and department
    user.name = name;
    if (avatar) user.avatar = avatar;
    user.role = role || user.role;
    if (role === 'official') {
      user.department = department || user.department;
    }
    await user.save();
    return res.status(200).json({
      success: true,
      data: user,
    });
  }

  // Check if user already exists by email
  user = await User.findOne({ email });
  if (user) {
    user.firebaseUid = firebaseUid;
    user.role = role || user.role;
    if (role === 'official') {
      user.department = department || user.department;
    }
    await user.save();
    return res.status(200).json({
      success: true,
      data: user,
    });
  }

  user = await User.create({
    firebaseUid: firebaseUid || undefined,
    name,
    email,
    avatar: avatar || '/images/avatar-default.jpg',
    role: role || 'citizen',
    department: role === 'official' ? department : undefined,
  });

  res.status(201).json({
    success: true,
    data: user,
  });
});

// POST /api/auth/login - Verify token and return user profile
export const login = asyncHandler(async (req, res) => {
  // If we reach here, auth middleware already verified the token
  // and attached req.user
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication failed',
    });
  }

  res.json({
    success: true,
    data: req.user,
  });
});

// POST /api/auth/google - Handle Google OAuth
export const googleAuth = asyncHandler(async (req, res) => {
  const { firebaseUid, name, email, avatar, role, department } = req.body;

  let user = await User.findOne({ firebaseUid });
  if (!user) {
    user = await User.findOne({ email });
    if (user) {
      // Link existing account to Firebase
      user.firebaseUid = firebaseUid;
      if (avatar) user.avatar = avatar;
      if (role) user.role = role;
      if (role === 'official') {
        user.department = department || user.department;
      }
      await user.save();
    } else {
      // Create new user
      user = await User.create({
        firebaseUid,
        name,
        email,
        avatar: avatar || '/images/avatar-default.jpg',
        role: role || 'citizen',
        department: role === 'official' ? department : undefined,
      });
    }
  } else {
    if (role && user.role !== role) {
      user.role = role;
      if (role === 'official') {
        user.department = department || user.department;
      }
      await user.save();
    }
  }

  res.json({
    success: true,
    data: user,
  });
});
