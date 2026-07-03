import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Issue from './models/Issue.js';
import Discussion from './models/Discussion.js';
import Event from './models/Event.js';
import Notification from './models/Notification.js';
import Comment from './models/Comment.js';

dotenv.config();

const usersData = [
  {
    name: 'Rahul Sharma',
    email: 'rahul.sharma@email.com',
    avatar: '/images/avatar-rahul.jpg',
    role: 'citizen',
    communityScore: 520,
    issuesReported: 12,
    issuesResolved: 8,
    eventsJoined: 3,
    badges: [
      { name: 'Top Reporter', icon: 'trophy', color: '#f59e0b', earnedAt: '2024-05-01' },
      { name: 'Active Citizen', icon: 'shield', color: '#3b82f6', earnedAt: '2024-04-15' },
      { name: 'Problem Solver', icon: 'star', color: '#10b981', earnedAt: '2024-03-20' },
      { name: 'Super Helper', icon: 'heart', color: '#ef4444', earnedAt: '2024-06-01' }
    ],
    location: 'Sector 7, Green Avenue'
  },
  {
    name: 'Anjali Verma',
    email: 'anjali@email.com',
    avatar: '/images/avatar-anjali.jpg',
    role: 'citizen',
    communityScore: 870,
    issuesReported: 18,
    issuesResolved: 14,
    eventsJoined: 5,
    badges: [{ name: 'Top Reporter', icon: 'trophy', color: '#f59e0b', earnedAt: '2024-01-01' }],
    location: 'Sector 4, Blue Street'
  },
  {
    name: 'Vikram Patel',
    email: 'vikram@email.com',
    avatar: '/images/avatar-vikram.jpg',
    role: 'citizen',
    communityScore: 530,
    issuesReported: 10,
    issuesResolved: 7,
    eventsJoined: 4,
    badges: [{ name: 'Active Citizen', icon: 'shield', color: '#3b82f6', earnedAt: '2024-02-01' }],
    location: 'Sector 9, River Road'
  },
  {
    name: 'Neha Gupta',
    email: 'neha@email.com',
    avatar: '/images/avatar-neha.jpg',
    role: 'citizen',
    communityScore: 410,
    issuesReported: 8,
    issuesResolved: 6,
    eventsJoined: 2,
    badges: [{ name: 'Problem Solver', icon: 'star', color: '#10b981', earnedAt: '2024-03-01' }],
    location: 'Sector 2, Park View'
  },
  {
    name: 'Official Electricity',
    email: 'electricity.dept@email.com',
    avatar: '/images/avatar-default.jpg',
    role: 'official',
    department: 'Electricity',
    communityScore: 0,
    location: 'Municipal Headquarters'
  },
  {
    name: 'Official Sanitation',
    email: 'sanitation.dept@email.com',
    avatar: '/images/avatar-default.jpg',
    role: 'official',
    department: 'Sanitation',
    communityScore: 0,
    location: 'Municipal Headquarters'
  },
  {
    name: 'Official Roads',
    email: 'roads.dept@email.com',
    avatar: '/images/avatar-default.jpg',
    role: 'official',
    department: 'Roads',
    communityScore: 0,
    location: 'Municipal Headquarters'
  },
  {
    name: 'Admin User',
    email: 'admin@email.com',
    avatar: '/images/avatar-default.jpg',
    role: 'admin',
    communityScore: 1000,
    location: 'City Hall'
  },
  {
    name: 'Moderator User',
    email: 'moderator@email.com',
    avatar: '/images/avatar-default.jpg',
    role: 'moderator',
    communityScore: 500,
    location: 'Sector 5, Civic Center'
  }
];

const seed = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/civicconnect';
    console.log('Connecting to database:', uri);
    await mongoose.connect(uri);
    console.log('Connected to database for seeding.');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Issue.deleteMany({}),
      Discussion.deleteMany({}),
      Event.deleteMany({}),
      Notification.deleteMany({}),
      Comment.deleteMany({})
    ]);
    console.log('Cleared existing database collections.');

    // 1. Insert Users
    const insertedUsers = await User.insertMany(usersData);
    console.log(`Seeded ${insertedUsers.length} users.`);

    const rahul = insertedUsers.find(u => u.name === 'Rahul Sharma');
    const anjali = insertedUsers.find(u => u.name === 'Anjali Verma');
    const vikram = insertedUsers.find(u => u.name === 'Vikram Patel');
    const neha = insertedUsers.find(u => u.name === 'Neha Gupta');
    const officialElectricity = insertedUsers.find(u => u.name === 'Official Electricity');
    const officialRoads = insertedUsers.find(u => u.name === 'Official Roads');

    // 2. Insert Issues
    const issuesData = [
      {
        issueNumber: '#23456',
        title: 'Pothole on 5th Street',
        description: 'Large pothole causing traffic issues and potential vehicle damage. Needs immediate attention.',
        category: 'Roads',
        status: 'in-progress',
        severity: 'high',
        location: 'Sector 9, 5th Street',
        coordinates: { type: 'Point', coordinates: [77.209, 28.6139] },
        reportedBy: anjali._id,
        image: '/images/issue-pothole.jpg',
        supporters: [rahul._id, vikram._id, neha._id],
        votes: 45,
        assignedTo: officialRoads._id,
        department: 'Roads',
        updates: [
          { content: 'Inspection team dispatched', official: true, createdBy: officialRoads._id },
          { content: 'Repair work scheduled for tomorrow', official: true, createdBy: officialRoads._id }
        ]
      },
      {
        issueNumber: '#23411',
        title: 'Garbage Overflow',
        description: 'Public waste bins overflowing for 3 days. Foul smell and health hazard.',
        category: 'Sanitation',
        status: 'resolved',
        severity: 'medium',
        location: 'Sector 7, Green Avenue',
        coordinates: { type: 'Point', coordinates: [77.211, 28.615] },
        reportedBy: neha._id,
        image: '/images/issue-garbage.jpg',
        supporters: [rahul._id, anjali._id],
        votes: 32,
        updates: [
          { content: 'Cleanup crew deployed', official: true },
          { content: 'Additional bins installed', official: true }
        ]
      },
      {
        issueNumber: '#23408',
        title: 'Broken Streetlight',
        description: 'Streetlight not working for a week. Area is very dark and unsafe at night.',
        category: 'Electricity',
        status: 'resolved',
        severity: 'medium',
        location: 'Sector 4, 12th Road',
        coordinates: { type: 'Point', coordinates: [77.208, 28.612] },
        reportedBy: anjali._id,
        image: '/images/issue-streetlight.jpg',
        supporters: [rahul._id, vikram._id],
        votes: 28,
        assignedTo: officialElectricity._id,
        department: 'Electricity',
        updates: [
          { content: 'Replacement part ordered', official: true, createdBy: officialElectricity._id },
          { content: 'Streetlight repaired', official: true, createdBy: officialElectricity._id }
        ]
      },
      {
        issueNumber: '#23400',
        title: 'Water Logging on Main Road',
        description: 'Severe water accumulation after rain. Drainage system blocked.',
        category: 'Drainage',
        status: 'in-progress',
        severity: 'high',
        location: 'Sector 2, Main Road',
        coordinates: { type: 'Point', coordinates: [77.212, 28.614] },
        reportedBy: rahul._id,
        image: '/images/issue-flood.jpg',
        supporters: [anjali._id, vikram._id],
        votes: 56,
        updates: [
          { content: 'Drainage team on site', official: true }
        ]
      },
      {
        issueNumber: '#23395',
        title: 'Road Repair Needed in Sector 4',
        description: 'The condition of roads in Sector 4 is getting worse. Multiple cracks and damage.',
        category: 'Roads',
        status: 'under-review',
        severity: 'medium',
        location: 'Sector 4, Ring Road',
        coordinates: { type: 'Point', coordinates: [77.207, 28.611] },
        reportedBy: vikram._id,
        image: '/images/issue-road.jpg',
        supporters: [rahul._id],
        votes: 22,
        updates: [
          { content: 'Assessment scheduled', official: true }
        ]
      },
      {
        issueNumber: '#23390',
        title: 'Garbage Collection Delay',
        description: 'Garbage not being collected on time in our area for past 2 weeks.',
        category: 'Sanitation',
        status: 'reported',
        severity: 'low',
        location: 'Sector 8, Rose Colony',
        coordinates: { type: 'Point', coordinates: [77.213, 28.616] },
        reportedBy: vikram._id,
        image: '/images/issue-garbage.jpg',
        supporters: [],
        votes: 14,
        updates: []
      }
    ];

    const insertedIssues = await Issue.insertMany(issuesData);
    console.log(`Seeded ${insertedIssues.length} issues.`);

    // 3. Seed Comments for issues
    const pothole = insertedIssues.find(i => i.title.includes('Pothole'));
    const garbage = insertedIssues.find(i => i.title.includes('Overflow'));
    const flood = insertedIssues.find(i => i.title.includes('Water Logging'));

    const commentsData = [
      { content: 'This is causing major traffic jams during peak hours.', user: vikram._id, issue: pothole._id, likes: 5 },
      { content: 'My car got damaged here yesterday.', user: neha._id, issue: pothole._id, likes: 3 },
      { content: 'This happens every week. Need permanent solution.', user: anjali._id, issue: garbage._id, likes: 8 },
      { content: 'Cannot walk through this area.', user: anjali._id, issue: flood._id, likes: 12 }
    ];

    await Comment.insertMany(commentsData);
    console.log('Seeded comments.');

    // 4. Insert Discussions
    const discussionsData = [
      {
        title: 'Road Repair Needed in Sector 4',
        content: 'The condition of roads in Sector 4 is getting worse day by day. Multiple potholes and cracks have appeared. I urge the authorities to take immediate action before monsoon hits.',
        coverImage: '/images/issue-road.jpg',
        author: rahul._id,
        category: 'Infrastructure',
        likes: 122,
        likedBy: [anjali._id, vikram._id],
        replies: 45,
        views: 890,
        trending: true
      },
      {
        title: 'Garbage Collection Delay',
        content: 'Garbage is not being collected on time in our area. It has been 2 weeks now. The smell is unbearable and it is becoming a health hazard.',
        coverImage: '/images/issue-garbage.jpg',
        author: vikram._id,
        category: 'Sanitation',
        likes: 85,
        likedBy: [rahul._id, neha._id],
        replies: 32,
        views: 650,
        trending: true
      },
      {
        title: 'New Park Proposal for Sector 8',
        content: 'Let\'s discuss the proposal for a new park in Sector 8. The area desperately needs green space for children and senior citizens.',
        coverImage: '/images/event-park.jpg',
        author: anjali._id,
        category: 'Development',
        likes: 64,
        replies: 28,
        views: 520,
        trending: false
      },
      {
        title: 'Streetlight Maintenance',
        content: 'Many streetlights are not working in Sector 3. It has become unsafe to walk at night. Please raise this issue.',
        coverImage: '/images/issue-streetlight.jpg',
        author: vikram._id,
        category: 'Electricity',
        likes: 42,
        replies: 18,
        views: 380,
        trending: false
      }
    ];

    await Discussion.insertMany(discussionsData);
    console.log('Seeded discussions.');

    // 5. Insert Events
    const eventsData = [
      {
        title: 'Clean City Drive',
        description: 'Join us for a city-wide cleanliness drive. Let\'s make our city beautiful together.',
        image: '/images/event-park.jpg',
        date: '20 May 2024',
        time: '7:00 AM',
        location: 'City Park, Sector 5',
        coordinates: { type: 'Point', coordinates: [77.21, 28.614] },
        category: 'Environment',
        volunteers: 49,
        maxVolunteers: 100,
        organizer: anjali._id,
        attendees: [rahul._id, vikram._id],
        status: 'upcoming'
      },
      {
        title: 'Tree Plantation',
        description: 'Plant saplings and contribute to a greener future. All equipment provided.',
        image: '/images/event-tree.jpg',
        date: '25 May 2024',
        time: '8:00 AM',
        location: 'Green Avenue, Sector 8',
        coordinates: { type: 'Point', coordinates: [77.215, 28.617] },
        category: 'Environment',
        volunteers: 32,
        maxVolunteers: 50,
        organizer: vikram._id,
        attendees: [rahul._id],
        status: 'upcoming'
      },
      {
        title: 'Blood Donation Camp',
        description: 'Donate blood, save lives. Free health checkup included.',
        image: '/images/event-blood.jpg',
        date: '30 May 2024',
        time: '10:00 AM',
        location: 'City Hospital',
        coordinates: { type: 'Point', coordinates: [77.205, 28.61] },
        category: 'Health',
        volunteers: 56,
        maxVolunteers: 80,
        organizer: anjali._id,
        attendees: [],
        status: 'upcoming'
      },
      {
        title: 'E-Waste Collection Drive',
        description: 'Responsibly dispose of your electronic waste. Collection points across the city.',
        image: '/images/event-ewaste.jpg',
        date: '5 June 2024',
        time: '9:00 AM',
        location: 'Tech Park, Sector 2',
        coordinates: { type: 'Point', coordinates: [77.218, 28.618] },
        category: 'Environment',
        volunteers: 28,
        maxVolunteers: 60,
        organizer: neha._id,
        attendees: [rahul._id],
        status: 'upcoming'
      }
    ];

    await Event.insertMany(eventsData);
    console.log('Seeded events.');

    // 6. Insert Notifications for Rahul Sharma (currentUser)
    const notificationsData = [
      { user: rahul._id, type: 'issue', title: 'Issue #23456 Updated', message: 'Issue status updated to In Progress', read: false, link: '/issues/23456' },
      { user: rahul._id, type: 'comment', title: 'Anjali Verma liked your comment', message: '"This needs urgent attention" got 5 likes', read: false },
      { user: rahul._id, type: 'event', title: 'New Event: Tree Plantation near you', message: 'Tree Plantation drive on 25 May at Green Avenue', read: false, link: '/events/2' },
      { user: rahul._id, type: 'badge', title: 'Congratulations!', message: 'You earned a new badge: Top Reporter', read: true },
      { user: rahul._id, type: 'issue', title: 'Issue #23411 Resolved', message: 'Garbage Overflow issue has been resolved', read: true, link: '/issues/23411' },
      { user: rahul._id, type: 'system', title: 'Weekly Report', message: 'Your weekly civic activity summary is ready', read: true },
      { user: rahul._id, type: 'comment', title: 'Vikram Patel replied', message: 'Replied to your comment on Road Repair issue', read: true }
    ];

    await Notification.insertMany(notificationsData);
    console.log('Seeded notifications.');

    console.log('🎉 Database seeding completed successfully.');
    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    mongoose.connection.close();
    process.exit(1);
  }
};

seed();
