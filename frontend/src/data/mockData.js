export const currentUser = {
  id: "1",
  name: "Rahul Sharma",
  email: "rahul.sharma@email.com",
  avatar: "/images/avatar-rahul.jpg",
  role: "citizen",
  communityScore: 520,
  issuesReported: 12,
  issuesResolved: 8,
  eventsJoined: 3,
  badges: [
    { id: "1", name: "Top Reporter", icon: "trophy", color: "#f59e0b", earnedAt: "2024-05-01" },
    { id: "2", name: "Active Citizen", icon: "shield", color: "#3b82f6", earnedAt: "2024-04-15" },
    { id: "3", name: "Problem Solver", icon: "star", color: "#10b981", earnedAt: "2024-03-20" },
    { id: "4", name: "Super Helper", icon: "heart", color: "#ef4444", earnedAt: "2024-06-01" }
  ],
  joinDate: "Jan 2024",
  location: "Sector 7, Green Avenue"
};
export const users = [
  currentUser,
  {
    id: "2",
    name: "Anjali Verma",
    email: "anjali@email.com",
    avatar: "/images/avatar-anjali.jpg",
    role: "citizen",
    communityScore: 870,
    issuesReported: 18,
    issuesResolved: 14,
    eventsJoined: 5,
    badges: [{ id: "5", name: "Top Reporter", icon: "trophy", color: "#f59e0b", earnedAt: "2024-01-01" }],
    joinDate: "Dec 2023",
    location: "Sector 4, Blue Street"
  },
  {
    id: "3",
    name: "Vikram Patel",
    email: "vikram@email.com",
    avatar: "/images/avatar-vikram.jpg",
    role: "citizen",
    communityScore: 530,
    issuesReported: 10,
    issuesResolved: 7,
    eventsJoined: 4,
    badges: [{ id: "6", name: "Active Citizen", icon: "shield", color: "#3b82f6", earnedAt: "2024-02-01" }],
    joinDate: "Jan 2024",
    location: "Sector 9, River Road"
  },
  {
    id: "4",
    name: "Neha Gupta",
    email: "neha@email.com",
    avatar: "/images/avatar-neha.jpg",
    role: "citizen",
    communityScore: 410,
    issuesReported: 8,
    issuesResolved: 6,
    eventsJoined: 2,
    badges: [{ id: "7", name: "Problem Solver", icon: "star", color: "#10b981", earnedAt: "2024-03-01" }],
    joinDate: "Feb 2024",
    location: "Sector 2, Park View"
  }
];
export const issues = [
  {
    id: "#23456",
    title: "Pothole on 5th Street",
    description: "Large pothole causing traffic issues and potential vehicle damage. Needs immediate attention.",
    category: "Roads",
    status: "in-progress",
    severity: "high",
    location: "Sector 9, 5th Street",
    coordinates: { lat: 28.6139, lng: 77.209 },
    reportedBy: users[1],
    reportedAt: "2 hours ago",
    image: "/images/issue-pothole.jpg",
    supporters: 24,
    comments: [
      { id: "c1", user: users[2], content: "This is causing major traffic jams during peak hours.", createdAt: "1 hour ago", likes: 5 },
      { id: "c2", user: users[3], content: "My car got damaged here yesterday.", createdAt: "30 min ago", likes: 3 }
    ],
    updates: [
      { id: "u1", content: "Inspection team dispatched", createdAt: "1 hour ago", official: true },
      { id: "u2", content: "Repair work scheduled for tomorrow", createdAt: "30 min ago", official: true }
    ],
    votes: 45
  },
  {
    id: "#23411",
    title: "Garbage Overflow",
    description: "Public waste bins overflowing for 3 days. Foul smell and health hazard.",
    category: "Sanitation",
    status: "resolved",
    severity: "medium",
    location: "Sector 7, Green Avenue",
    coordinates: { lat: 28.615, lng: 77.211 },
    reportedBy: users[3],
    reportedAt: "1 day ago",
    image: "/images/issue-garbage.jpg",
    supporters: 18,
    comments: [
      { id: "c3", user: users[1], content: "This happens every week. Need permanent solution.", createdAt: "12 hours ago", likes: 8 }
    ],
    updates: [
      { id: "u3", content: "Cleanup crew deployed", createdAt: "20 hours ago", official: true },
      { id: "u4", content: "Additional bins installed", createdAt: "2 hours ago", official: true }
    ],
    votes: 32
  },
  {
    id: "#23408",
    title: "Broken Streetlight",
    description: "Streetlight not working for a week. Area is very dark and unsafe at night.",
    category: "Electricity",
    status: "resolved",
    severity: "medium",
    location: "Sector 4, 12th Road",
    coordinates: { lat: 28.612, lng: 77.208 },
    reportedBy: users[2],
    reportedAt: "3 days ago",
    image: "/images/issue-streetlight.jpg",
    supporters: 31,
    comments: [],
    updates: [
      { id: "u5", content: "Replacement part ordered", createdAt: "2 days ago", official: true },
      { id: "u6", content: "Streetlight repaired", createdAt: "5 hours ago", official: true }
    ],
    votes: 28
  },
  {
    id: "#23400",
    title: "Water Logging on Main Road",
    description: "Severe water accumulation after rain. Drainage system blocked.",
    category: "Drainage",
    status: "in-progress",
    severity: "high",
    location: "Sector 2, Main Road",
    coordinates: { lat: 28.614, lng: 77.212 },
    reportedBy: users[0],
    reportedAt: "5 hours ago",
    image: "/images/issue-flood.jpg",
    supporters: 42,
    comments: [
      { id: "c4", user: users[1], content: "Cannot walk through this area.", createdAt: "3 hours ago", likes: 12 }
    ],
    updates: [
      { id: "u7", content: "Drainage team on site", createdAt: "2 hours ago", official: true }
    ],
    votes: 56
  },
  {
    id: "#23395",
    title: "Road Repair Needed in Sector 4",
    description: "The condition of roads in Sector 4 is getting worse. Multiple cracks and damage.",
    category: "Roads",
    status: "under-review",
    severity: "medium",
    location: "Sector 4, Ring Road",
    coordinates: { lat: 28.611, lng: 77.207 },
    reportedBy: users[3],
    reportedAt: "1 week ago",
    image: "/images/issue-road.jpg",
    supporters: 15,
    comments: [],
    updates: [{ id: "u8", content: "Assessment scheduled", createdAt: "5 days ago", official: true }],
    votes: 22
  },
  {
    id: "#23390",
    title: "Garbage Collection Delay",
    description: "Garbage not being collected on time in our area for past 2 weeks.",
    category: "Sanitation",
    status: "pending",
    severity: "low",
    location: "Sector 8, Rose Colony",
    coordinates: { lat: 28.616, lng: 77.213 },
    reportedBy: users[3],
    reportedAt: "2 weeks ago",
    image: "/images/issue-garbage.jpg",
    supporters: 8,
    comments: [],
    updates: [],
    votes: 14
  }
];
export const events = [
  {
    id: "1",
    title: "Clean City Drive",
    description: "Join us for a city-wide cleanliness drive. Let's make our city beautiful together.",
    image: "/images/event-park.jpg",
    date: "20 May 2024",
    time: "7:00 AM",
    location: "City Park, Sector 5",
    coordinates: { lat: 28.614, lng: 77.21 },
    category: "Environment",
    volunteers: 49,
    maxVolunteers: 100,
    organizer: users[1],
    attendees: [users[0], users[2]],
    status: "upcoming"
  },
  {
    id: "2",
    title: "Tree Plantation",
    description: "Plant saplings and contribute to a greener future. All equipment provided.",
    image: "/images/event-tree.jpg",
    date: "25 May 2024",
    time: "8:00 AM",
    location: "Green Avenue, Sector 8",
    coordinates: { lat: 28.617, lng: 77.215 },
    category: "Environment",
    volunteers: 32,
    maxVolunteers: 50,
    organizer: users[2],
    attendees: [users[0]],
    status: "upcoming"
  },
  {
    id: "3",
    title: "Blood Donation Camp",
    description: "Donate blood, save lives. Free health checkup included.",
    image: "/images/event-blood.jpg",
    date: "30 May 2024",
    time: "10:00 AM",
    location: "City Hospital",
    coordinates: { lat: 28.61, lng: 77.205 },
    category: "Health",
    volunteers: 56,
    maxVolunteers: 80,
    organizer: users[1],
    attendees: [],
    status: "upcoming"
  },
  {
    id: "4",
    title: "E-Waste Collection Drive",
    description: "Responsibly dispose of your electronic waste. Collection points across the city.",
    image: "/images/event-ewaste.jpg",
    date: "5 June 2024",
    time: "9:00 AM",
    location: "Tech Park, Sector 2",
    coordinates: { lat: 28.618, lng: 77.218 },
    category: "Environment",
    volunteers: 28,
    maxVolunteers: 60,
    organizer: users[3],
    attendees: [users[0]],
    status: "upcoming"
  }
];
export const discussions = [
  {
    id: "1",
    title: "Road Repair Needed in Sector 4",
    content: "The condition of roads in Sector 4 is getting worse day by day. Multiple potholes and cracks have appeared. I urge the authorities to take immediate action before monsoon hits.",
    coverImage: "/images/issue-road.jpg",
    author: users[0],
    category: "Infrastructure",
    createdAt: "2 hours ago",
    likes: 122,
    replies: 45,
    views: 890,
    trending: true
  },
  {
    id: "2",
    title: "Garbage Collection Delay",
    content: "Garbage is not being collected on time in our area. It has been 2 weeks now. The smell is unbearable and it is becoming a health hazard.",
    coverImage: "/images/issue-garbage.jpg",
    author: users[3],
    category: "Sanitation",
    createdAt: "5 hours ago",
    likes: 85,
    replies: 32,
    views: 650,
    trending: true
  },
  {
    id: "3",
    title: "New Park Proposal for Sector 8",
    content: "Let's discuss the proposal for a new park in Sector 8. The area desperately needs green space for children and senior citizens.",
    coverImage: "/images/event-park.jpg",
    author: users[1],
    category: "Development",
    createdAt: "1 day ago",
    likes: 64,
    replies: 28,
    views: 520,
    trending: false
  },
  {
    id: "4",
    title: "Streetlight Maintenance",
    content: "Many streetlights are not working in Sector 3. It has become unsafe to walk at night. Please raise this issue.",
    coverImage: "/images/issue-streetlight.jpg",
    author: users[2],
    category: "Electricity",
    createdAt: "2 days ago",
    likes: 42,
    replies: 18,
    views: 380,
    trending: false
  }
];
export const notifications = [
  { id: "1", type: "issue", title: "Issue #23456 Updated", message: "Issue status updated to In Progress", read: false, createdAt: "2 min ago", link: "/issues/23456" },
  { id: "2", type: "comment", title: "Anjali Verma liked your comment", message: '"This needs urgent attention" got 5 likes', read: false, createdAt: "10 min ago" },
  { id: "3", type: "event", title: "New Event: Tree Plantation near you", message: "Tree Plantation drive on 25 May at Green Avenue", read: false, createdAt: "30 min ago", link: "/events/2" },
  { id: "4", type: "badge", title: "Congratulations!", message: "You earned a new badge: Top Reporter", read: true, createdAt: "1 day ago" },
  { id: "5", type: "issue", title: "Issue #23411 Resolved", message: "Garbage Overflow issue has been resolved", read: true, createdAt: "1 day ago", link: "/issues/23411" },
  { id: "6", type: "system", title: "Weekly Report", message: "Your weekly civic activity summary is ready", read: true, createdAt: "3 days ago" },
  { id: "7", type: "comment", title: "Vikram Patel replied", message: "Replied to your comment on Road Repair issue", read: true, createdAt: "4 days ago" }
];
export const leaderboard = [
  { user: users[1], rank: 1, points: 870 },
  { user: users[0], rank: 2, points: 520 },
  { user: users[2], rank: 3, points: 530 },
  { user: users[3], rank: 4, points: 410 }
];
export const departmentStats = [
  { department: "Roads", assigned: 12, inProgress: 5, resolved: 45, avgResolution: 4.2 },
  { department: "Sanitation", assigned: 8, inProgress: 3, resolved: 62, avgResolution: 2.8 },
  { department: "Electricity", assigned: 6, inProgress: 4, resolved: 38, avgResolution: 3.5 },
  { department: "Drainage", assigned: 4, inProgress: 2, resolved: 28, avgResolution: 5.1 },
  { department: "Water Supply", assigned: 7, inProgress: 3, resolved: 52, avgResolution: 3.8 },
  { department: "Parks", assigned: 3, inProgress: 1, resolved: 18, avgResolution: 6.2 }
];
export const aiMessages = [
  { id: "1", role: "assistant", content: "Hello! I'm your CivicConnect AI assistant. How can I help you today?", timestamp: "10:00 AM", actions: ["Report an issue", "Check issue status", "Find nearby events"] }
];
export const statsData = {
  totalIssues: 15230,
  resolved: 10032,
  inProgress: 2245,
  activeCitizens: 16820,
  totalCitizens: 18920,
  resolutionRate: 92,
  avgRating: 4.6
};
export const chartData = [
  { name: "Mon", issues: 12, resolved: 8 },
  { name: "Tue", issues: 18, resolved: 14 },
  { name: "Wed", issues: 15, resolved: 11 },
  { name: "Thu", issues: 22, resolved: 16 },
  { name: "Fri", issues: 28, resolved: 20 },
  { name: "Sat", issues: 20, resolved: 15 },
  { name: "Sun", issues: 16, resolved: 12 }
];
export const categoryChartData = [
  { name: "Roads", value: 35, color: "#3b82f6" },
  { name: "Sanitation", value: 25, color: "#10b981" },
  { name: "Electricity", value: 20, color: "#f59e0b" },
  { name: "Water Supply", value: 12, color: "#8b5cf6" },
  { name: "Others", value: 8, color: "#6b7280" }
];
export const areaChartData = [
  { name: "Sector 1", issues: 45 },
  { name: "Sector 2", issues: 62 },
  { name: "Sector 3", issues: 38 },
  { name: "Sector 4", issues: 85 },
  { name: "Sector 5", issues: 52 },
  { name: "Sector 6", issues: 41 },
  { name: "Sector 7", issues: 67 },
  { name: "Sector 8", issues: 33 }
];
