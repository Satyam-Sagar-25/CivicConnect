
CivicConnect is a next-generation, premium citizen-engagement portal designed to bridge the gap between residents and municipal governance. Empowered by Google Gemini 2.5 Flash, the platform streamlines the reporting, categorization, and duplicate check of urban issues, enabling cities to take swift, data-driven corrective actions while rewarding citizens through volunteering and community scoreboards.

---

##  Key Features

###  Gemini-Powered Intelligent Engine
*   **AI Image Analysis**: Citizens upload photos of infrastructure issues (potholes, water leaks, broken streetlights), and the Gemini 2.5 Flash API automatically identifies the issue, suggests the correct category, assigns severity levels, and drafts a descriptive report summary.
*   **AI Duplicate Detection**: Before submitting, the AI cross-checks the new report against active issues in the same category and neighborhood to prevent duplicate tickets, suggesting users upvote existing reports instead.
*   **Civic Assistant Chatbot**: A personalized, context-aware chatbot that guides citizens on how to report issues, status of reported complaints, and active volunteering events in their area.

###  Live Leaflet Geospatial Tracking
*   Interactive Leaflet Map containing precise pins of reported civic complaints.
*   Real-time filtering based on Category (Roads, Sanitation, Electricity, etc.) and Status (Reported, Under Review, Assigned, In Progress, Resolved).
*   Coordinates pick-up tool during issue reporting for high accuracy.

###  Gamified Civic Engagement
*   **Leaderboard**: Highlights top-performing citizens based on their community scores.
*   **Badges**: Users earn custom badges (e.g., *Top Reporter*, *Active Citizen*, *Problem Solver*, *Super Helper*) by reporting verified issues or volunteering in events.
*   **Community Scores**: Points are awarded when reported issues get verified or when users volunteer in municipal cleanups, tree plantations, or town halls.

###  Multi-Role Architecture
1.  **Citizen**: Report issues, vote/support local complaints, participate in discussions, register for events, and track personal contributions.
2.  **Municipal Official**: Access department-specific dashboards, assign workers, post progress updates, and mark issues as resolved.
3.  **Community Moderator**: Review public report submittals, flag/delete duplicates or inappropriate content, and verify issues.
4.  **Administrator**: Full platform oversight, department creation, database management, and system usage analytics.

---

##  Tech Stack

### Frontend
*   **Framework**: React + Vite
*   **Styling & UI Components**: Tailwind CSS
*   **Animations**: [Framer Motion] & [GSAP] for fluid transitions
*   **Interactive Maps**: [Leaflet] & [React Leaflet v5]
*   **Visualizations & Analytics**: [Recharts]
*   **3D Elements**: [Three.js]

### Backend
*   **Runtime & Server**: [Node.js v20] & [Express.js]
*   **Database**: [MongoDB]
*   **Authentication**: [Firebase Auth],[Firebase Admin SDK] 
*   **Media Hosting**: [Cloudinary]
*   **AI Integration**: [@google/generative-ai] 

---

##  Project Structure

```text
CivicConnect/
├── backend/                   # Node.js + Express backend
│   ├── config/                # DB & SDK Initializations
│   ├── controllers/           # Route logic (AI, Issues, Users, Events, etc.)
│   ├── middleware/            # Auth, Upload, and Error handling
│   ├── models/                # Mongoose Database schemas
│   ├── routes/                # Express API endpoints
│   ├── services/              # Gemini & Cloudinary external service integrations
│   ├── index.js               # Express application entry point
│   ├── seed.js                # Database seeder script
│   └── package.json
│
└── frontend/                  # React + Vite frontend
    ├── public/                # Static assets (icons, maps, fallbacks)
    ├── src/
    │   ├── components/        # Reusable Shadcn UI & layout components
    │   ├── contexts/          # Auth context (Firebase & mock mode)
    │   ├── data/              # Static & dummy data files
    │   ├── hooks/             # Custom utility hooks
    │   ├── lib/               # Utility functions (utils.js)
    │   ├── pages/             # Page views (Admin, Home, Report, Map, etc.)
    │   ├── services/          # API services wrapper (axios clients)
    │   ├── App.jsx            # Routing and overall page wrapper setup
    │   ├── index.css          # Core CSS stylesheet
    │   └── main.jsx           # App mounting point
    ├── package.json
    └── tailwind.config.js     # Tailwind design tokens
```

---

##  Test Accounts (Developer Login)


| User Type | Email Address | Password | Main View Dashboard |


| **Electricity Official** | `electrical1@gmail.com` | `satyam` | `/official` (Manage electrical outages & streetlights) |
| **Community Moderator** | `moderator@gmail.com` | `satyam` | `/moderator` (Verify reports, review spam or duplicates) |
| **System Admin** | `admin@gmail.com` | `satyam` | `/admin` (Global metrics, analytics, full access) |

---

