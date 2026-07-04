import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router";
import {
  AlertCircle,
  Clock,
  CheckCircle2,
  Star,
  ChevronRight,
  Building2,
  TrendingUp,
  Activity,
  MessageSquare
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import GlassCard from "@/components/shared/GlassCard";
import AnimatedCounter from "@/components/shared/AnimatedCounter";
import StatusBadge from "@/components/shared/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import apiService from "@/services/api";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const MOCK_PI_DATA = [
  { name: "Roads", value: 35, color: "#3b82f6" },
  { name: "Sanitation", value: 25, color: "#10b981" },
  { name: "Electricity", value: 20, color: "#f59e0b" },
  { name: "Drainage", value: 12, color: "#8b5cf6" },
  { name: "Others", value: 8, color: "#6b7280" }
];

const MOCK_WEEKLY_DATA = [
  { day: "Mon", assigned: 4, resolved: 3 },
  { day: "Tue", assigned: 6, resolved: 4 },
  { day: "Wed", assigned: 5, resolved: 5 },
  { day: "Thu", assigned: 8, resolved: 6 },
  { day: "Fri", assigned: 7, resolved: 8 },
  { day: "Sat", assigned: 3, resolved: 4 },
  { day: "Sun", assigned: 2, resolved: 3 }
];

export default function OfficialDashboard() {
  const { user } = useAuth();
  const [issuesList, setIssuesList] = useState([]);
  const [stats, setStats] = useState({
    assigned: 0,
    inProgress: 0,
    resolved: 0,
    avgRating: 4.6,
    avgResolutionTime: 0,
    resolutionRate: 0
  });
  const [weeklyTrend, setWeeklyTrend] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [officialUpdates, setOfficialUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");

  const filteredIssues = issuesList.filter((issue) => {
    const matchesSearch =
      issue.title?.toLowerCase().includes(search.toLowerCase()) ||
      issue.issueNumber?.toLowerCase().includes(search.toLowerCase()) ||
      issue._id?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || issue.status === statusFilter;

    const matchesSeverity =
      severityFilter === "all" || issue.severity === severityFilter;

    return matchesSearch && matchesStatus && matchesSeverity;
  });

  useEffect(() => {
    if (!user) return;
    const fetchOfficialData = async () => {
      setLoading(true);
      try {
        const [issuesRes, statsRes] = await Promise.all([
          apiService.official.getAssignedIssues(),
          apiService.official.getStats()
        ]);
        if (issuesRes.success) {
          setIssuesList(issuesRes.data);
        }
        if (statsRes.success) {
          setStats(statsRes.data);
          setWeeklyTrend(statsRes.data.weeklyData || []);
          setCategoryData(statsRes.data.categoryStats || []);
          setRecentActivity(statsRes.data.recentActivity || []);
          setOfficialUpdates(statsRes.data.officialUpdates || []);
        }
      } catch (err) {
        console.error("Error loading official dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOfficialData();
  }, [user]);

  const kpis = [
    { label: "Assigned to Me", value: stats.assigned, icon: AlertCircle, color: "#3b82f6" },
    { label: "In Progress", value: stats.inProgress, icon: Clock, color: "#f59e0b" },
    { label: "Resolved", value: stats.resolved, icon: CheckCircle2, color: "#10b981" },
    { label: "Avg. Res. Time", value: stats.avgResolutionTime || 0, icon: Clock, color: "#8b5cf6", suffix: " hrs" },
    { label: "Resolution Rate", value: stats.resolutionRate, icon: TrendingUp, color: "#10b981", suffix: "%" }
  ];

  const displayWeeklyData = weeklyTrend.length > 0 ? weeklyTrend : MOCK_WEEKLY_DATA;
  const displayPieData = categoryData.length > 0 ? categoryData : MOCK_PI_DATA;

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Building2 className="w-5 h-5 text-primary" />
              <span className="text-sm text-primary font-semibold">{user?.department || "General"} Department</span>
            </div>
            <h1 className="font-display text-3xl font-semibold text-slate-800">Official Dashboard</h1>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {kpis.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <GlassCard className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${stat.color}15` }}>
                    <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
                  </div>
                </div>
                <p className="text-xl font-display font-bold text-slate-800">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix || ""} />
                </p>
                <p className="text-xs text-slate-500 font-semibold">{stat.label}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Charts */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-2"
          >
            <GlassCard className="p-5">
              <h3 className="font-display font-semibold text-slate-800 mb-4">Weekly Performance</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={displayWeeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                  />
                  <Bar dataKey="assigned" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="resolved" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </GlassCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <GlassCard className="p-5">
              <h3 className="font-display font-semibold text-slate-800 mb-4">Issues by Category</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={displayPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="value"
                    stroke="none"
                  >
                    {displayPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-3 mt-2">
                {displayPieData.map((item) => (
                  <div key={item.name} className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs text-slate-500 font-semibold">{item.name}</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </motion.div>
        </div>

        {/* Recent Activity & Official Updates */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
          >
            <GlassCard className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <Activity className="w-5 h-5 text-primary" />
                <h3 className="font-display font-semibold text-slate-800">Recent Activity</h3>
              </div>
              <div className="space-y-3.5">
                {recentActivity.length > 0 ? (
                  recentActivity.map((act) => (
                    <div key={act.id} className="flex items-start gap-3 p-2 rounded-xl hover:bg-slate-50/50 transition-colors">
                      <div className="w-2 h-2 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-700 font-medium">{act.text}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{new Date(act.time).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 text-center py-8">No recent activity matching your query.</p>
                )}
              </div>
            </GlassCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.48 }}
          >
            <GlassCard className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare className="w-5 h-5 text-primary" />
                <h3 className="font-display font-semibold text-slate-800">Recent Progress Updates</h3>
              </div>
              <div className="space-y-3.5">
                {officialUpdates.length > 0 ? (
                  officialUpdates.map((upd) => (
                    <div key={upd._id} className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100/50">
                      <img src={upd.createdBy?.avatar || "/images/avatar-default.jpg"} alt="" className="w-6 h-6 rounded-full object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-xs text-slate-700">{upd.createdBy?.name || "Official"}</span>
                          <span className="text-[10px] text-slate-400">{new Date(upd.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                        </div>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">
                          Posted on <Link to={`/issues/${upd.issueNumber?.replace("#", "") || upd.issueId}`} className="text-primary hover:underline font-semibold">{upd.issueNumber}</Link>
                        </p>
                        <p className="text-sm text-slate-600 font-medium mt-1 leading-normal italic">"{upd.content}"</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 text-center py-8">No progress updates posted yet.</p>
                )}
              </div>
            </GlassCard>
          </motion.div>
        </div>

        {/* Issue Queue */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <GlassCard className="overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-semibold text-slate-800">Issue Queue</h3>
                <p className="text-xs text-slate-500 mt-0.5">Manage and resolve reported civic issues.</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {/* Search */}
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by ID or Title..."
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 w-48 font-semibold text-slate-700 placeholder:text-slate-400"
                />
                
                {/* Status Filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs outline-none focus:border-primary text-slate-600 font-semibold cursor-pointer"
                >
                  <option value="all">All Statuses</option>
                  <option value="reported">Reported</option>
                  <option value="under-review">Under Review</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="rejected">Rejected</option>
                </select>

                {/* Severity Filter */}
                <select
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs outline-none focus:border-primary text-slate-600 font-semibold cursor-pointer"
                >
                  <option value="all">All Severities</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>
            <div className="overflow-x-auto">
              {loading ? (
                <div className="p-12 text-center">
                  <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                  <p className="text-slate-400 text-xs font-semibold">Fetching department issues...</p>
                </div>
              ) : filteredIssues.length > 0 ? (
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-xs text-slate-400 uppercase tracking-wider">
                      <th className="px-5 py-3 font-semibold">ID</th>
                      <th className="px-5 py-3 font-semibold">Issue</th>
                      <th className="px-5 py-3 font-semibold">Location</th>
                      <th className="px-5 py-3 font-semibold">Priority</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredIssues.map((issue, i) => (
                      <motion.tr
                        key={issue._id || issue.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 + i * 0.05 }}
                        className="border-t border-slate-50 hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="px-5 py-3 text-sm font-semibold text-slate-600">{issue.issueNumber || issue.id}</td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <img src={issue.image || "/images/hero-city.jpg"} alt="" className="w-8 h-8 rounded-lg object-cover" />
                            <span className="text-sm text-slate-700 font-semibold">{issue.title}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-sm text-slate-500 font-medium">{issue.location.split(",")[0]}</td>
                        <td className="px-5 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-bold uppercase ${
                            issue.severity === "high" ? "bg-red-100 text-red-600" : 
                            issue.severity === "medium" ? "bg-amber-100 text-amber-600" : 
                            "bg-emerald-100 text-emerald-600"
                          }`}>
                            {issue.severity}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <StatusBadge status={issue.status} size="sm" />
                        </td>
                        <td className="px-5 py-3">
                          <Link to={`/issues/${issue.issueNumber?.replace("#", "") || issue._id}`} className="text-sm text-primary hover:underline font-semibold">
                            Manage
                          </Link>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-sm text-slate-400 text-center py-12">
                  {issuesList.length > 0
                    ? "No issues match your search and filter criteria."
                    : "No issues currently assigned to your department queue."}
                </p>
              )}
            </div>
          </GlassCard>
        </motion.div>
      </motion.div>
    </DashboardLayout>
  );
}
