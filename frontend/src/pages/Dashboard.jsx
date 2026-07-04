import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router";
import {
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  MapPin,
  Trophy,
  ChevronRight,
  Bell,
  Star,
  MessageSquare,
  Heart
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import GlassCard from "@/components/shared/GlassCard";
import AnimatedCounter from "@/components/shared/AnimatedCounter";
import StatusBadge from "@/components/shared/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import apiService from "@/services/api";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function Dashboard() {
  const { user } = useAuth();
  const [nearbyIssues, setNearbyIssues] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [activities, setActivities] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  // Load dashboard data
  useEffect(() => {
    const loadData = async () => {
      try {
        const [issuesRes, leaderboardRes, notifRes, statsRes, unreadRes] = await Promise.all([
          apiService.issues.getIssues({ limit: 3 }),
          apiService.users.getLeaderboard(4),
          apiService.notifications.getNotifications(1, 4),
          apiService.admin.getStats().catch(() => ({ success: false })), // Fallback if admin API fails
          apiService.notifications.getUnreadCount().catch(() => ({ success: true, data: { count: 0 } }))
        ]);

        if (issuesRes.success) setNearbyIssues(issuesRes.data);
        if (leaderboardRes.success) setLeaderboard(leaderboardRes.data);
        if (unreadRes.success) setUnreadNotifications(unreadRes.data.count);
        
        if (notifRes.success) {
          const mappedActivities = notifRes.data.map(notif => {
            let icon = AlertCircle;
            let color = "text-blue-500";
            let bg = "bg-blue-50";
            
            if (notif.type === "issue" && notif.message.toLowerCase().includes("resolve")) {
              icon = CheckCircle2;
              color = "text-emerald-500";
              bg = "bg-emerald-50";
            } else if (notif.type === "badge") {
              icon = Star;
              color = "text-amber-500";
              bg = "bg-amber-50";
            } else if (notif.type === "comment") {
              icon = MessageSquare;
              color = "text-indigo-500";
              bg = "bg-indigo-50";
            } else if (notif.type === "issue" && notif.message.toLowerCase().includes("update")) {
              icon = AlertCircle;
              color = "text-red-500";
              bg = "bg-red-50";
            }
            
            // Basic relative time parsing helper
            const timeDiff = new Date() - new Date(notif.createdAt);
            const mins = Math.floor(timeDiff / 60000);
            const hours = Math.floor(mins / 6000);
            const days = Math.floor(hours / 24);
            let timeStr = "Just now";
            if (days > 0) timeStr = `${days} day${days > 1 ? "s" : ""} ago`;
            else if (hours > 0) timeStr = `${hours} hour${hours > 1 ? "s" : ""} ago`;
            else if (mins > 0) timeStr = `${mins} min${mins > 1 ? "s" : ""} ago`;

            return {
              icon,
              text: notif.message,
              time: timeStr,
              color,
              bg
            };
          });
          setActivities(mappedActivities);
        }

        // Handle chart data or fall back to default mock chart
        if (statsRes.success && statsRes.data.chartData?.length > 0) {
          setChartData(statsRes.data.chartData);
        } else {
          setChartData([
            { name: "Mon", issues: 12, resolved: 8 },
            { name: "Tue", issues: 18, resolved: 14 },
            { name: "Wed", issues: 15, resolved: 11 },
            { name: "Thu", issues: 22, resolved: 16 },
            { name: "Fri", issues: 28, resolved: 20 },
            { name: "Sat", issues: 20, resolved: 15 },
            { name: "Sun", issues: 16, resolved: 12 }
          ]);
        }
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      }
    };
    loadData();
  }, []);

  const currentUser = user || {
    name: "Rahul Sharma",
    issuesReported: 0,
    issuesResolved: 0,
    eventsJoined: 0,
    communityScore: 0
  };

  const stats = [
    { label: "Issues Reported", value: currentUser.issuesReported, icon: AlertCircle, color: "#3b82f6", bg: "bg-blue-50" },
    { label: "Issues Resolved", value: currentUser.issuesResolved, icon: CheckCircle2, color: "#10b981", bg: "bg-emerald-50" },
    { label: "Events Joined", value: currentUser.eventsJoined, icon: Star, color: "#f59e0b", bg: "bg-amber-50" },
    { label: "Community Score", value: currentUser.communityScore, icon: Trophy, color: "#8b5cf6", bg: "bg-purple-50" }
  ];

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-semibold text-slate-800">
              Welcome back, {currentUser.name.split(" ")[0]}!
            </h1>
            <p className="text-slate-500 mt-1">Let's make our city better today.</p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/notifications" className="relative w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center hover:bg-slate-50 transition-colors">
              <Bell className="w-5 h-5 text-slate-500" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                  {unreadNotifications}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <GlassCard hover className="p-5">
                <div className="flex items-start justify-between">
                  <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                    <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
                  </div>
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                </div>
                <p className="text-2xl font-display font-bold text-slate-800 mt-3">
                  <AnimatedCounter value={stat.value} />
                </p>
                <p className="text-sm text-slate-500">{stat.label}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Live Map Overview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-2"
          >
            <GlassCard className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-semibold text-slate-800">Live Map Overview</h3>
                <Link to="/map" className="text-sm text-primary hover:underline flex items-center gap-1">
                  View Full Map <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="relative h-64 rounded-xl overflow-hidden bg-slate-100">
                <img src="/images/hero-city.jpg" alt="Map" className="w-full h-full object-cover opacity-80" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center bg-white/70 backdrop-blur-md p-4 rounded-2xl shadow-xl">
                    <MapPin className="w-8 h-8 text-primary mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-700">Interactive Civic Map</p>
                    <Link to="/map" className="text-xs text-primary mt-1 inline-block hover:underline font-medium">Open Live Map</Link>
                  </div>
                </div>
                {/* Pins */}
                {[
                  { top: "30%", left: "25%", color: "bg-red-500" },
                  { top: "45%", left: "60%", color: "bg-amber-500" },
                  { top: "60%", left: "40%", color: "bg-emerald-500" },
                  { top: "35%", left: "75%", color: "bg-blue-500" }
                ].map((pin, i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                    className={`absolute w-3 h-3 rounded-full ${pin.color} shadow-lg`}
                    style={{ top: pin.top, left: pin.left }}
                  >
                    <span className="absolute inset-0 rounded-full animate-ping opacity-50" style={{ backgroundColor: "inherit" }} />
                  </motion.div>
                ))}
              </div>

              <div className="mt-4">
                <ResponsiveContainer width="100%" height={120}>
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorIssues" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                    />
                    <Area type="monotone" dataKey="issues" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorIssues)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </motion.div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Recent Activity */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <GlassCard className="p-5">
                <h3 className="font-display font-semibold text-slate-800 mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  {activities.length > 0 ? (
                    activities.map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + i * 0.1 }}
                        className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50/50 transition-colors"
                      >
                        <div className={`w-8 h-8 rounded-lg ${item.bg} flex items-center justify-center flex-shrink-0`}>
                          <item.icon className={`w-4 h-4 ${item.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-slate-700 truncate font-medium">{item.text}</p>
                          <p className="text-xs text-slate-400">{item.time}</p>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-400 text-center py-6">No recent updates.</p>
                  )}
                </div>
              </GlassCard>
            </motion.div>

            {/* Leaderboard */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <GlassCard className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-semibold text-slate-800">Leaderboard</h3>
                  <span className="text-xs text-slate-400">This Month</span>
                </div>
                <div className="space-y-3">
                  {leaderboard.length > 0 ? (
                    leaderboard.map((entry, i) => (
                      <motion.div
                        key={entry.user._id || entry.user.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 + i * 0.1 }}
                        className="flex items-center gap-3"
                      >
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          i === 0 ? "bg-amber-100 text-amber-700" :
                          i === 1 ? "bg-slate-100 text-slate-600" :
                          i === 2 ? "bg-orange-100 text-orange-700" :
                          "bg-slate-50 text-slate-400"
                        }`}>
                          {entry.rank}
                        </span>
                        <img src={entry.user.avatar} alt={entry.user.name} className="w-8 h-8 rounded-full object-cover" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-700 truncate">{entry.user.name}</p>
                        </div>
                        <span className="text-sm font-semibold text-primary">{entry.points} pts</span>
                      </motion.div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-400 text-center py-6">Loading leaderboard...</p>
                  )}
                </div>
                <Link to="/leaderboard" className="flex items-center justify-center gap-1 mt-4 text-sm text-primary hover:underline font-medium">
                  View Full Leaderboard <ChevronRight className="w-4 h-4" />
                </Link>
              </GlassCard>
            </motion.div>
          </div>
        </div>

        {/* Nearby Issues */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-lg text-slate-800">Recent Issues</h3>
            <Link to="/map" className="text-sm text-primary hover:underline flex items-center gap-1">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {nearbyIssues.length > 0 ? (
              nearbyIssues.map((issue, i) => (
                <Link to={`/issues/${issue._id || issue.id || issue.issueNumber?.replace('#', '')}`} key={issue._id || issue.id}>
                  <GlassCard hover delay={i * 0.1} className="p-4">
                    <div className="flex items-start gap-3">
                      <img src={issue.image || "/images/hero-city.jpg"} alt={issue.title} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-slate-800 truncate group-hover:text-primary transition-colors">{issue.title}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <StatusBadge status={issue.status} size="sm" />
                          <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                            issue.severity === "high" ? "bg-red-100 text-red-600" :
                            issue.severity === "medium" ? "bg-amber-100 text-amber-600" :
                            "bg-emerald-100 text-emerald-600"
                          }`}>
                            {issue.severity}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {issue.location.split(",")[0]}
                          </span>
                          <span className="flex items-center gap-1">
                            <Heart className="w-3 h-3" />
                            {issue.votes}
                          </span>
                        </div>
                      </div>
                    </div>
                  </GlassCard>
                </Link>
              ))
            ) : (
              <p className="text-sm text-slate-400 col-span-3 text-center py-6">No reported issues found.</p>
            )}
          </div>
        </motion.div>
      </motion.div>
    </DashboardLayout>
  );
}
