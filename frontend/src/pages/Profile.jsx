import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router";
import {
  MapPin,
  Calendar,
  Trophy,
  Star,
  Award,
  TrendingUp,
  Activity,
  CheckCircle2
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import GlassCard from "@/components/shared/GlassCard";
import AnimatedCounter from "@/components/shared/AnimatedCounter";
import { useAuth } from "@/contexts/AuthContext";
import apiService from "@/services/api";

export default function Profile() {
  const { user } = useAuth();
  const [profileUser, setProfileUser] = useState(null);
  const [userIssues, setUserIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const res = await apiService.users.getMe();
        if (res.success) {
          setProfileUser(res.data);
        }
      } catch (err) {
        console.error("Error loading dynamic user profile:", err);
      }
    };
    fetchProfileData();
  }, []);

  useEffect(() => {
    if (!user) return;
    const fetchUserIssues = async () => {
      try {
        const res = await apiService.issues.getIssues({ reportedBy: user._id });
        if (res.success) {
          // Filter issues reported by current user ID
          setUserIssues(res.data.filter(i => (i.reportedBy?._id || i.reportedBy) === user._id));
        }
      } catch (err) {
        console.error("Error loading user profile issues:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUserIssues();
  }, [user]);

  const currentUser = profileUser || user || {
    name: "Rahul Sharma",
    avatar: "/images/avatar-rahul.jpg",
    location: "Sector 7, Green Avenue",
    joinDate: "Jan 2024",
    communityScore: 0,
    issuesReported: 0,
    issuesResolved: 0,
    eventsJoined: 0,
    badges: []
  };

  const resolutionRate = currentUser.issuesReported > 0
    ? Math.round((currentUser.issuesResolved / currentUser.issuesReported) * 100)
    : 100;

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Cover */}
        <div className="relative h-48 rounded-3xl overflow-hidden mb-20">
          <img src="/images/profile-cover.jpg" alt="Cover" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        </div>

        {/* Profile Card */}
        <div className="relative -mt-28 px-6 mb-8">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="glass rounded-3xl p-6 flex flex-col md:flex-row items-start md:items-center gap-6"
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-24 h-24 rounded-2xl object-cover ring-4 ring-white shadow-lg"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="font-display text-2xl font-semibold text-slate-800">{currentUser.name}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary capitalize">
                  {currentUser.role || 'citizen'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-slate-500">
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-primary" />
                  {currentUser.location || "Sector 7, Green Avenue"}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4 text-primary" />
                  Joined {currentUser.createdAt ? new Date(currentUser.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : (currentUser.joinDate || "Jan 2024")}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-center px-4 py-2 bg-primary/10 rounded-xl">
                <p className="text-2xl font-display font-bold text-primary">
                  <AnimatedCounter value={currentUser.communityScore} />
                </p>
                <p className="text-xs text-slate-500 font-medium">Score</p>
              </div>
              <div className="text-center px-4 py-2 bg-emerald-50 rounded-xl">
                <p className="text-2xl font-display font-bold text-emerald-600">
                  <AnimatedCounter value={resolutionRate} />
                  <span className="text-sm">%</span>
                </p>
                <p className="text-xs text-slate-500 font-medium">Success</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Issues Reported", value: currentUser.issuesReported, icon: Activity, color: "text-blue-500", bg: "bg-blue-50" },
            { label: "Issues Resolved", value: currentUser.issuesResolved, icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50" },
            { label: "Events Joined", value: currentUser.eventsJoined, icon: Star, color: "text-amber-500", bg: "bg-amber-50" },
            { label: "Community Score", value: currentUser.communityScore, icon: Trophy, color: "text-purple-500", bg: "bg-purple-50" }
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
            >
              <GlassCard className="p-4 text-center">
                <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mx-auto mb-2`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <p className="text-xl font-display font-bold text-slate-800">
                  <AnimatedCounter value={stat.value} />
                </p>
                <p className="text-xs text-slate-500 font-medium">{stat.label}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Badges */}
          <div className="lg:col-span-2 space-y-6">
            <GlassCard className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-semibold text-slate-800">Badges Earned</h3>
                <Link to="#" className="text-sm text-primary hover:underline font-medium">View All</Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {currentUser.badges && currentUser.badges.length > 0 ? (
                  currentUser.badges.map((badge, i) => (
                    <motion.div
                      key={badge._id || i}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.4 + i * 0.1, type: "spring" }}
                      className="text-center p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors group"
                    >
                      <div
                        className="w-14 h-14 rounded-full mx-auto mb-2 flex items-center justify-center transition-transform group-hover:scale-110"
                        style={{ backgroundColor: `${badge.color}20` }}
                      >
                        <Award className="w-7 h-7" style={{ color: badge.color }} />
                      </div>
                      <p className="text-sm font-semibold text-slate-700">{badge.name}</p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {badge.earnedAt ? new Date(badge.earnedAt).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "Earned"}
                      </p>
                    </motion.div>
                  ))
                ) : (
                  <p className="text-sm text-slate-400 text-center py-6 col-span-4">Start reporting issues and joining events to earn badges!</p>
                )}
              </div>
            </GlassCard>

            {/* Recent Activity */}
            <GlassCard className="p-6">
              <h3 className="font-display font-semibold text-slate-800 mb-4">Recent Activity</h3>
              <div className="space-y-3">
                {loading ? (
                  <div className="flex justify-center py-4">
                    <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : userIssues.length > 0 ? (
                  userIssues.slice(0, 3).map((issue, i) => (
                    <motion.div
                      key={issue._id || issue.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + i * 0.1 }}
                      className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors"
                    >
                      <img src={issue.image || "/images/hero-city.jpg"} alt="" className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">{issue.title}</p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-slate-400 font-medium">
                          <span>{new Date(issue.createdAt).toLocaleDateString()}</span>
                          <span className={`px-1.5 py-0.5 rounded-full ${
                            issue.status === "resolved" ? "bg-emerald-100 text-emerald-600" : 
                            issue.status === "in-progress" ? "bg-amber-100 text-amber-600" : 
                            "bg-blue-100 text-blue-600"
                          }`}>
                            {issue.status}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <p className="text-sm text-slate-400 text-center py-4">No recent activity</p>
                )}
              </div>
            </GlassCard>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Impact Score */}
            <GlassCard className="p-6 text-center">
              <h3 className="font-display font-semibold text-slate-800 mb-4">Impact Score</h3>
              <div className="relative w-32 h-32 mx-auto">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="#f1f5f9" strokeWidth="8" />
                  <motion.circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 42}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - 0.72) }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div>
                    <p className="text-2xl font-display font-bold text-slate-800">72%</p>
                    <p className="text-[10px] text-slate-400 font-semibold">Impact</p>
                  </div>
                </div>
              </div>
              <p className="text-sm text-slate-500 mt-3 font-medium">Top 15% of contributors</p>
            </GlassCard>

            {/* Quick Stats */}
            <GlassCard className="p-5">
              <h3 className="font-display font-semibold text-slate-800 mb-3">Quick Stats</h3>
              <div className="space-y-3">
                {[
                  { label: "Resolution Rate", value: `${resolutionRate}%`, icon: TrendingUp, color: "text-emerald-500" },
                  { label: "Issues Reported", value: `${currentUser.issuesReported}`, icon: Activity, color: "text-blue-500" },
                  { label: "Points Earned", value: `${currentUser.communityScore} pts`, icon: Trophy, color: "text-amber-500" }
                ].map((stat) => (
                  <div key={stat.label} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                      <stat.icon className={`w-4 h-4 ${stat.color}`} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-slate-600 font-medium">{stat.label}</p>
                    </div>
                    <p className="text-sm font-bold text-slate-800">{stat.value}</p>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
