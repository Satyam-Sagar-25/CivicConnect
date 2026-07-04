import Event from '../models/Event.js';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { createNotification, awardBadge } from '../services/notificationService.js';
import { uploadToCloudinary } from '../middleware/upload.js';

// POST /api/events
export const createEvent = asyncHandler(async (req, res) => {
  const { title, description, image, date, time, location, coordinates, category, maxVolunteers } = req.body;

  let parsedCoordinates;
  if (coordinates) {
    try {
      parsedCoordinates = typeof coordinates === 'string' ? JSON.parse(coordinates) : coordinates;
    } catch (e) {
      console.error('Error parsing coordinates in createEvent:', e);
    }
  }

  // Handle image — either from file upload or from body
  let finalImage = '';
  if (req.file) {
    finalImage = await uploadToCloudinary(req.file.buffer, 'civicconnect/events');
  } else if (image) {
    finalImage = image;
  }

  const eventData = {
    title,
    description,
    image: finalImage,
    date,
    time,
    location,
    category,
    maxVolunteers: maxVolunteers ? parseInt(maxVolunteers) : 100,
    organizer: req.user._id,
  };

  if (parsedCoordinates) {
    eventData.coordinates = {
      type: 'Point',
      coordinates: [parsedCoordinates.lng || parsedCoordinates.coordinates[0], parsedCoordinates.lat || parsedCoordinates.coordinates[1]],
    };
  }

  const event = await Event.create(eventData);
  const populated = await Event.findById(event._id).populate('organizer', 'name avatar');

  res.status(201).json({ success: true, data: populated });
});

// GET /api/events
export const getEvents = asyncHandler(async (req, res) => {
  const { status, category, page = 1, limit = 20 } = req.query;

  const filter = {};
  if (status) filter.status = status;
  if (category) filter.category = category;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Event.countDocuments(filter);

  const events = await Event.find(filter)
    .populate('organizer', 'name avatar')
    .populate('attendees', 'name avatar')
    .sort({ date: 1 })
    .skip(skip)
    .limit(parseInt(limit));

  res.json({
    success: true,
    data: events,
    pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
  });
});

// GET /api/events/:id
export const getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id)
    .populate('organizer', 'name avatar email')
    .populate('attendees', 'name avatar');

  if (!event) {
    return res.status(404).json({ success: false, message: 'Event not found' });
  }

  res.json({ success: true, data: event });
});

// POST /api/events/:id/join
export const toggleJoin = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    return res.status(404).json({ success: false, message: 'Event not found' });
  }

  const userId = req.user._id;
  const idx = event.attendees.findIndex(id => id.toString() === userId.toString());

  if (idx > -1) {
    // Leave
    event.attendees.splice(idx, 1);
    event.volunteers = Math.max(0, event.volunteers - 1);
    await User.findByIdAndUpdate(userId, { $inc: { eventsJoined: -1 } });
  } else {
    // Join
    if (event.volunteers >= event.maxVolunteers) {
      return res.status(400).json({ success: false, message: 'Event is full' });
    }
    event.attendees.push(userId);
    event.volunteers += 1;
    await User.findByIdAndUpdate(userId, {
      $inc: { eventsJoined: 1, communityScore: 5 },
    });

    // Notify organizer
    if (event.organizer.toString() !== userId.toString()) {
      await createNotification({
        userId: event.organizer,
        type: 'event',
        title: 'New Volunteer',
        message: `${req.user.name} joined your event: ${event.title}`,
        link: `/events/${event._id}`,
      });
    }

    // Badge check
    const user = await User.findById(userId);
    if (user.eventsJoined >= 3 && !user.badges.find((b) => b.name === 'Active Citizen')) {
      await awardBadge(user, 'Active Citizen', 'shield', '#3b82f6');
    }
  }

  await event.save();

  res.json({
    success: true,
    data: { joined: idx === -1, volunteers: event.volunteers },
  });
});

// DELETE /api/events/:id
export const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    return res.status(404).json({ success: false, message: 'Event not found' });
  }

  const isOrganizer = event.organizer.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOrganizer && !isAdmin) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  await Event.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Event deleted' });
});
