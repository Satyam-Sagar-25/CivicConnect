import { motion, useInView } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowRight,
  Activity,
  Shield,
  Zap,
  Users,
  TrendingUp,
  MapPin,
  ChevronRight,
  Bot,
  Sparkles,
  Network
} from "lucide-react";
import CitySync from "@/components/effects/CitySync";
import Navigation from "@/components/layout/Navigation";
import Footer from "@/components/layout/Footer";
import AnimatedCounter from "@/components/shared/AnimatedCounter";
import IssueCard from "@/components/shared/IssueCard";
import AIChat from "@/components/shared/AIChat";
import { issues, events, statsData } from "@/data/mockData";
import apiService from "@/services/api";
import { formatTimeAgo } from "@/lib/utils";

const features = [
  { icon: Bot, title: "AI Issue Detection", description: "Upload photos and our AI instantly identifies and categorizes civic issues.", color: "#3b82f6" },
  { icon: Network, title: "Smart Duplicate Check", description: "Our system detects duplicate reports and merges them to improve efficiency.", color: "#10b981" },
  { icon: TrendingUp, title: "Priority Prediction", description: "AI predicts issue priority based on severity, impact, and location data.", color: "#f59e0b" },
  { icon: Shield, title: "Smart Assignments", description: "Issues are automatically routed to the right department for fastest resolution.", color: "#8b5cf6" }
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
};

function HeroSection({ pulseIssues }) {
  const displayIssues = pulseIssues && pulseIssues.length > 0 ? pulseIssues : issues.slice(0, 3);

  return <section className="relative h-screen w-full overflow-hidden bg-civic-darker">
    <CitySync />
    <div className="hero-vignette absolute inset-0 z-10 pointer-events-none" />

    <div className="relative z-20 h-full flex items-center">
      <div className="max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 mb-6"
          >
            <Sparkles className="w-4 h-4 text-primary-light" />
            <span className="text-sm text-blue-200">AI Powered Civic Platform</span>
          </motion.div>

          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-semibold text-gradient-hero leading-tight mb-6">
            Fix Your City<br />Together.
          </h1>

          <p className="text-lg text-slate-300 mb-8 max-w-lg leading-relaxed">
            Report issues, track progress, and build better communities with AI. Join thousands of citizens making a real difference.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link
              to="/report"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-primary text-white font-medium hover:bg-primary-dark hover:shadow-glow transition-all duration-300"
            >
              Report Issue
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/map"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white font-medium hover:bg-white/20 transition-all duration-300"
            >
              Explore Map
              <MapPin className="w-4 h-4" />
            </Link>

          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="hidden lg:block"
        >
          <div className="relative">
            <div className="glass-dark rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-white font-display font-semibold">Community Pulse</h3>
                <Activity className="w-5 h-5 text-primary-light" />
              </div>
              <div className="space-y-3">
                {displayIssues.map((issue, idx) => {
                  const issueIdString = issue._id || issue.id;
                  const linkId = issueIdString.toString().replace('#', '');
                  return (
                    <Link
                      to={`/issues/${linkId}`}
                      key={issueIdString}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors block"
                    >
                      <div className={`w-2 h-2 rounded-full ${issue.status === "resolved" ? "bg-emerald-400" : (issue.status === "in-progress" || issue.status === "under-review") ? "bg-amber-400" : "bg-blue-400"}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white/90 truncate">{issue.title}</p>
                        <p className="text-xs text-white/50">{issue.reportedAt || formatTimeAgo(issue.createdAt)}</p>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full uppercase ${issue.status === "resolved" ? "bg-emerald-500/20 text-emerald-300" : (issue.status === "in-progress" || issue.status === "under-review") ? "bg-amber-500/20 text-amber-300" : "bg-blue-500/20 text-blue-300"}`}>
                        {issue.status}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>

    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.5 }}
      className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
    >
      <div className="flex flex-col items-center gap-2 text-white/40">
        <span className="text-xs uppercase tracking-widest">Scroll to explore</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-5 h-8 rounded-full border-2 border-white/20 flex items-start justify-center pt-1"
        >
          <div className="w-1 h-2 rounded-full bg-white/40" />
        </motion.div>
      </div>
    </motion.div>
  </section>;
}

function StatsSection({ stats }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  
  const displayStats = stats || [
    { label: "Issues Reported", value: statsData.totalIssues, icon: Activity },
    { label: "Issues Resolved", value: statsData.resolved, icon: Shield },
    { label: "In Progress", value: statsData.inProgress, icon: Zap },
    { label: "Active Citizens", value: statsData.activeCitizens, icon: Users }
  ];

  return <section ref={ref} className="py-20 bg-civic-bg">
    <div className="max-w-7xl mx-auto px-6">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        className="grid grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {displayStats.map((stat) => <motion.div
          key={stat.label}
          variants={itemVariants}
          whileHover={{ y: -4 }}
          className="bg-white rounded-2xl p-6 shadow-card hover:shadow-card-hover transition-all duration-300"
        >
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
            <stat.icon className="w-5 h-5 text-primary" />
          </div>
          <p className="text-3xl font-display font-bold text-slate-800">
            <AnimatedCounter value={stat.value} />
          </p>
          <p className="text-sm text-slate-500 mt-1">{stat.label}</p>
        </motion.div>)}
      </motion.div>
    </div>
  </section>;
}

function FeaturesSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  return <section id="features" ref={ref} className="py-24 bg-civic-bg">
    <div className="max-w-7xl mx-auto px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        className="text-center mb-16"
      >
        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
          <Sparkles className="w-4 h-4" />
          AI-Powered Features
        </span>
        <h2 className="font-display text-4xl font-semibold text-slate-800 mb-4">
          Smart Tools for Smarter Cities
        </h2>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
          Our AI engine analyzes, prioritizes, and routes every report to ensure the fastest resolution possible.
        </p>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {features.map((feature) => <motion.div
          key={feature.title}
          variants={itemVariants}
          whileHover={{ y: -8, transition: { duration: 0.3 } }}
          className="group bg-white rounded-2xl p-6 shadow-card hover:shadow-card-hover transition-all duration-300 border border-transparent hover:border-primary/10"
        >
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110"
            style={{ backgroundColor: `${feature.color}15` }}
          >
            <feature.icon className="w-6 h-6" style={{ color: feature.color }} />
          </div>
          <h3 className="font-display font-semibold text-lg text-slate-800 mb-2">{feature.title}</h3>
          <p className="text-sm text-slate-500 leading-relaxed">{feature.description}</p>
        </motion.div>)}
      </motion.div>
    </div>
  </section>;
}

function LiveFeedSection({ liveIssues, selectedCategory, onSelectCategory }) {
  const ref = useRef(null);
  const navigate = useNavigate();
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  let displayLiveIssues = liveIssues || [];
  if (displayLiveIssues.length === 0) {
    if (selectedCategory) {
      displayLiveIssues = issues.filter(issue => 
        issue.category.toLowerCase().includes(selectedCategory.toLowerCase().split(" ")[0])
      ).slice(0, 4);
    } else {
      displayLiveIssues = issues.slice(0, 4);
    }
  }

  return <section ref={ref} className="py-24 bg-white">
    <div className="max-w-7xl mx-auto px-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          className="lg:col-span-1"
        >
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 text-emerald-600 text-sm font-medium mb-4">
            <MapPin className="w-4 h-4" />
            Live Feed
          </span>
          <h2 className="font-display text-4xl font-semibold text-slate-800 mb-4">
            Issues Near You
          </h2>
          <p className="text-slate-500 mb-6 leading-relaxed">
            Stay informed about what is happening in your neighborhood. Browse real-time reports from fellow citizens.
          </p>
          <Link
            to="/map"
            className="inline-flex items-center gap-2 text-primary font-medium hover:gap-3 transition-all font-semibold"
          >
            View Full Map
            <ChevronRight className="w-4 h-4" />
          </Link>

          <div className="mt-8 p-5 rounded-2xl bg-civic-bg border border-slate-100">
            <h4 className="font-display font-semibold text-sm text-slate-700 mb-3">Filter by Category</h4>
            <div className="flex flex-wrap gap-2">
              {["Roads", "Sanitation", "Electricity", "Water Supply", "Safety"].map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => onSelectCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-primary border-primary text-white hover:bg-primary-dark"
                        : "bg-white border-slate-200 text-slate-600 hover:border-primary hover:text-primary"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {displayLiveIssues.map((issue, idx) => {
            const issueId = (issue._id || issue.id).toString().replace('#', '');
            return (
              <IssueCard 
                key={issue._id || issue.id} 
                issue={issue} 
                index={idx}
                onClick={() => navigate(`/issues/${issueId}`)}
              />
            );
          })}
        </motion.div>
      </div>
    </div>
  </section>;
}

function EventsPreviewSection({ upcomingEvents }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const navigate = useNavigate();

  const displayEvents = upcomingEvents && upcomingEvents.length > 0 ? upcomingEvents : events.slice(0, 4);

  return <section ref={ref} className="py-24 bg-civic-bg">
    <div className="max-w-7xl mx-auto px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        className="flex items-end justify-between mb-12"
      >
        <div>
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-50 text-purple-600 text-sm font-medium mb-4">
            <Users className="w-4 h-4" />
            Community
          </span>
          <h2 className="font-display text-4xl font-semibold text-slate-800">
            Upcoming Events
          </h2>
        </div>
        <Link
          to="/events"
          className="hidden md:inline-flex items-center gap-2 text-primary font-medium hover:gap-3 transition-all font-semibold"
        >
          View All Events
          <ChevronRight className="w-4 h-4" />
        </Link>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {displayEvents.map((event, idx) => {
          const eventId = (event._id || event.id).toString();
          const attendeesList = event.attendees || [];
          const volunteerCount = event.volunteers || attendeesList.length || 0;
          const displayDate = event.date ? (new Date(event.date).getTime() ? new Date(event.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : event.date) : "";

          return (
            <motion.div
              key={eventId}
              variants={itemVariants}
              whileHover={{ y: -8 }}
              onClick={() => navigate(`/events`)}
              className="group bg-white rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer"
            >
              <div className="relative h-40 overflow-hidden">
                <img src={event.image || "/images/hero-city.jpg"} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-3 left-3 px-2 py-1.5 rounded-lg bg-white/90 backdrop-blur-sm text-xs font-medium text-slate-700">
                  {displayDate}
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-display font-semibold text-slate-800 mb-1 group-hover:text-primary transition-colors line-clamp-1">
                  {event.title}
                </h3>
                <div className="flex items-center gap-1 text-xs text-slate-500 mb-3">
                  <MapPin className="w-3 h-3" />
                  {event.location}
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex -space-x-2">
                    {attendeesList.slice(0, 3).map((a, j) => (
                      <img 
                        key={j} 
                        src={a.avatar || "/images/avatar-default.jpg"} 
                        alt="" 
                        className="w-6 h-6 rounded-full border-2 border-white object-cover" 
                      />
                    ))}
                    {volunteerCount > 3 && (
                      <span className="w-6 h-6 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] text-slate-500">
                        +{volunteerCount - 3}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400">{volunteerCount} joined</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  </section>;
}

export default function Home() {
  const [pulseIssues, setPulseIssues] = useState([]);
  const [liveIssues, setLiveIssues] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [stats, setStats] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        // Fetch Community Pulse Issues (latest 3)
        const pulseRes = await apiService.issues.getIssues({ limit: 3, sort: "-createdAt" });
        if (pulseRes.success && pulseRes.data) {
          setPulseIssues(pulseRes.data);
        }

        // Fetch Upcoming Events (top 4)
        const eventsRes = await apiService.events.getEvents({ limit: 4 });
        if (eventsRes.success && eventsRes.data) {
          setUpcomingEvents(eventsRes.data);
        }

        // Fetch Stats dynamically from issues endpoint
        const [totalRes, resolvedRes, inProgressRes] = await Promise.all([
          apiService.issues.getIssues({ limit: 1 }),
          apiService.issues.getIssues({ status: "resolved", limit: 1 }),
          apiService.issues.getIssues({ status: "in-progress", limit: 1 }),
        ]);

        const totalIssuesVal = totalRes?.pagination?.total ?? statsData.totalIssues;
        const resolvedVal = resolvedRes?.pagination?.total ?? statsData.resolved;
        const inProgressVal = inProgressRes?.pagination?.total ?? statsData.inProgress;
        
        // Active citizens: leaderboard count scale
        const leaderboardRes = await apiService.users.getLeaderboard(10);
        let activeCitizensVal = statsData.activeCitizens;
        if (leaderboardRes.success && leaderboardRes.data) {
          activeCitizensVal = Math.max(leaderboardRes.data.length * 3, statsData.activeCitizens);
        }

        setStats([
          { label: "Issues Reported", value: totalIssuesVal, icon: Activity },
          { label: "Issues Resolved", value: resolvedVal, icon: Shield },
          { label: "In Progress", value: inProgressVal, icon: Zap },
          { label: "Active Citizens", value: activeCitizensVal, icon: Users }
        ]);
      } catch (err) {
        console.error("Error loading initial landing page data:", err);
      }
    };

    loadInitialData();
  }, []);

  useEffect(() => {
    const loadLiveFeed = async () => {
      try {
        const filters = { limit: 4 };
        if (selectedCategory) {
          filters.category = selectedCategory;
        }
        const issuesRes = await apiService.issues.getIssues(filters);
        if (issuesRes.success && issuesRes.data) {
          setLiveIssues(issuesRes.data);
        }
      } catch (err) {
        console.error("Error loading live feed issues:", err);
      }
    };

    loadLiveFeed();
  }, [selectedCategory]);

  const handleSelectCategory = (category) => {
    if (selectedCategory === category) {
      setSelectedCategory(null);
    } else {
      setSelectedCategory(category);
    }
  };

  return <div className="min-h-screen">
    <Navigation />
    <HeroSection pulseIssues={pulseIssues} />
    <StatsSection stats={stats} />
    <FeaturesSection />
    <LiveFeedSection 
      liveIssues={liveIssues} 
      selectedCategory={selectedCategory} 
      onSelectCategory={handleSelectCategory} 
    />
    <EventsPreviewSection upcomingEvents={upcomingEvents} />
    <Footer />
    <AIChat />
  </div>;
}
