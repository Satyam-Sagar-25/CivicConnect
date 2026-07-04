import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router";
import {
  Shield,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Trash2,
  XCircle,
  Clock,
  Check,
  Building2,
  AlertTriangle,
  UserCheck
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import GlassCard from "@/components/shared/GlassCard";
import StatusBadge from "@/components/shared/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import apiService from "@/services/api";

export default function ModeratorDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("issues");
  const [issues, setIssues] = useState([]);
  const [discussions, setDiscussions] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actioningId, setActioningId] = useState(null);

  const fetchModerationData = async () => {
    setLoading(true);
    try {
      // Fetch issues and discussions in parallel
      const [issuesRes, discussionsRes] = await Promise.all([
        apiService.issues.getIssues(),
        apiService.discussions.getDiscussions({ limit: 100 })
      ]);

      if (issuesRes.success) {
        setIssues(issuesRes.data);
      }
      if (discussionsRes.success) {
        setDiscussions(discussionsRes.data);
      }

      // Populate some mock reported comments for community moderation demonstration
      setComments([
        {
          _id: "c1",
          content: "This report is fake! Stop complaining about nothing, stupid citizens.",
          user: { name: "Anxious Citizen", avatar: "/images/avatar-default.jpg" },
          discussionId: discussionsRes.data?.[0]?._id || "d1",
          discussionTitle: discussionsRes.data?.[0]?.title || "Streetlamp repair delays",
          createdAt: new Date().toISOString()
        },
        {
          _id: "c2",
          content: "Municipal staff are completely useless and corrupt. Do not pay taxes!",
          user: { name: "AngryUser99", avatar: "/images/avatar-default.jpg" },
          discussionId: discussionsRes.data?.[1]?._id || "d2",
          discussionTitle: discussionsRes.data?.[1]?.title || "New public park feedback",
          createdAt: new Date().toISOString()
        }
      ]);
    } catch (err) {
      console.error("Error loading moderation data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModerationData();
  }, []);

  const handleVerifyIssue = async (issueId) => {
    setActioningId(issueId);
    try {
      const res = await apiService.issues.verify(issueId);
      if (res.success) {
        setIssues(prev => prev.map(issue => issue._id === issueId ? { ...issue, verified: true } : issue));
      }
    } catch (err) {
      console.error("Error verifying issue:", err);
      alert(err.response?.data?.message || "Failed to verify issue.");
    } finally {
      setActioningId(null);
    }
  };

  const handleRejectIssue = async (issueId) => {
    if (!window.confirm("Are you sure you want to reject and delete this report as spam/invalid?")) return;
    setActioningId(issueId);
    try {
      const res = await apiService.issues.delete(issueId);
      if (res.success) {
        setIssues(prev => prev.filter(issue => issue._id !== issueId));
      }
    } catch (err) {
      console.error("Error rejecting issue:", err);
      alert(err.response?.data?.message || "Failed to reject issue.");
    } finally {
      setActioningId(null);
    }
  };

  const handleDeleteDiscussion = async (discussionId) => {
    if (!window.confirm("Are you sure you want to delete this discussion post as inappropriate?")) return;
    try {
      const res = await apiService.discussions.delete(discussionId);
      if (res.success) {
        setDiscussions(prev => prev.filter(d => d._id !== discussionId));
      }
    } catch (err) {
      console.error("Error deleting discussion:", err);
      alert("Failed to delete discussion.");
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Are you sure you want to delete this comment as inappropriate?")) return;
    setComments(prev => prev.filter(c => c._id !== commentId));
  };

  // Metrics
  const unverifiedIssues = issues.filter(i => !i.verified);
  const verifiedIssuesCount = issues.filter(i => i.verified).length;

  const stats = [
    { label: "Unverified Reports", value: unverifiedIssues.length, icon: AlertTriangle, color: "#f59e0b" },
    { label: "Verified Reports", value: verifiedIssuesCount, icon: CheckCircle2, color: "#10b981" },
    { label: "Active Discussions", value: discussions.length, icon: MessageSquare, color: "#3b82f6" },
    { label: "Pending Flags", value: comments.length, icon: AlertCircle, color: "#ef4444" }
  ];

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Shield className="w-5 h-5 text-primary" />
              <span className="text-sm text-primary font-semibold">Moderator Portal</span>
            </div>
            <h1 className="font-display text-3xl font-semibold text-slate-800">Community Moderation</h1>
            <p className="text-slate-500 mt-1">Review civic reports, verify community posts, and moderate discussions.</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <GlassCard className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{stat.label}</span>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${stat.color}15` }}>
                    <stat.icon className="w-4.5 h-4.5" style={{ color: stat.color }} />
                  </div>
                </div>
                <p className="text-2xl font-display font-bold text-slate-800">{stat.value}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-px">
          {[
            { id: "issues", label: "Verify Issues", count: unverifiedIssues.length },
            { id: "discussions", label: "Moderate Discussions", count: discussions.length },
            { id: "comments", label: "Flagged Comments", count: comments.length }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 font-display text-sm font-semibold border-b-2 transition-all cursor-pointer relative -bottom-px ${
                activeTab === tab.id
                  ? "border-primary text-primary"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                  tab.id === "comments" ? "bg-red-100 text-red-600" : "bg-slate-100 text-slate-600"
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
          >
            {loading ? (
              <div className="p-16 text-center">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-slate-400 text-xs font-semibold">Loading queue items...</p>
              </div>
            ) : activeTab === "issues" ? (
              <GlassCard className="p-5">
                <h3 className="font-display font-semibold text-slate-800 mb-4">Issues Pending Verification</h3>
                <div className="overflow-x-auto">
                  {unverifiedIssues.length > 0 ? (
                    <table className="w-full">
                      <thead>
                        <tr className="text-left text-xs text-slate-400 uppercase tracking-wider">
                          <th className="px-4 py-3 font-semibold">ID</th>
                          <th className="px-4 py-3 font-semibold">Issue</th>
                          <th className="px-4 py-3 font-semibold">Category</th>
                          <th className="px-4 py-3 font-semibold">Severity</th>
                          <th className="px-4 py-3 font-semibold">Status</th>
                          <th className="px-4 py-3 font-semibold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {unverifiedIssues.map((issue) => (
                          <tr key={issue._id} className="border-t border-slate-50 hover:bg-slate-50/50 transition-colors">
                            <td className="px-4 py-3.5 text-xs font-bold text-slate-500">{issue.issueNumber || issue._id.substring(0, 8)}</td>
                            <td className="px-4 py-3.5">
                              <div>
                                <Link to={`/issues/${issue.issueNumber?.replace("#", "") || issue._id}`} className="text-sm font-semibold text-slate-700 hover:text-primary hover:underline">
                                  {issue.title}
                                </Link>
                                <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{issue.location}</p>
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                                {issue.category}
                              </span>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                                issue.severity === "high" ? "bg-red-100 text-red-600" :
                                issue.severity === "medium" ? "bg-amber-100 text-amber-600" :
                                "bg-emerald-100 text-emerald-600"
                              }`}>
                                {issue.severity}
                              </span>
                            </td>
                            <td className="px-4 py-3.5">
                              <StatusBadge status={issue.status} size="sm" />
                            </td>
                            <td className="px-4 py-3.5 text-right space-x-2">
                              <button
                                disabled={actioningId === issue._id}
                                onClick={() => handleVerifyIssue(issue._id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors"
                              >
                                <Check className="w-3.5 h-3.5" /> Verify
                              </button>
                              <button
                                disabled={actioningId === issue._id}
                                onClick={() => handleRejectIssue(issue._id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-50 hover:bg-red-100 disabled:opacity-50 text-red-600 text-xs font-bold rounded-lg cursor-pointer transition-colors"
                              >
                                <XCircle className="w-3.5 h-3.5" /> Reject
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="text-center py-12">
                      <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                      <p className="text-sm font-semibold text-slate-700">All reports are verified!</p>
                      <p className="text-xs text-slate-400 mt-1">No unverified issues currently in the queue.</p>
                    </div>
                  )}
                </div>
              </GlassCard>
            ) : activeTab === "discussions" ? (
              <GlassCard className="p-5">
                <h3 className="font-display font-semibold text-slate-800 mb-4">Moderate Community Discussions</h3>
                <div className="space-y-3">
                  {discussions.length > 0 ? (
                    discussions.map((d) => (
                      <div key={d._id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-4 group">
                        <div className="min-w-0">
                          <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase">
                            {d.category}
                          </span>
                          <h4 className="font-display font-semibold text-slate-800 mt-1.5">{d.title}</h4>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-1">{d.content}</p>
                          <div className="flex items-center gap-4 mt-2.5 text-[10px] text-slate-400 font-bold">
                            <span>Author: {d.author?.name || "Citizen"}</span>
                            <span>•</span>
                            <span>Replies: {d.replies || 0}</span>
                            <span>•</span>
                            <span>Likes: {d.likes || 0}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteDiscussion(d._id)}
                          className="p-2 rounded-xl bg-white border border-slate-200 text-red-500 hover:bg-red-50 hover:border-red-200 transition-all opacity-0 group-hover:opacity-100 cursor-pointer flex-shrink-0"
                          title="Delete Post"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-400 text-center py-8">No community discussions found.</p>
                  )}
                </div>
              </GlassCard>
            ) : (
              <GlassCard className="p-5">
                <h3 className="font-display font-semibold text-slate-800 mb-4">Flagged Comments & Replies</h3>
                <div className="space-y-3">
                  {comments.length > 0 ? (
                    comments.map((c) => (
                      <div key={c._id} className="p-4 rounded-2xl bg-red-50/30 border border-red-100/50 flex items-start justify-between gap-4 group">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-bold text-slate-700">{c.user?.name}</span>
                            <span className="text-slate-400">•</span>
                            <span className="text-slate-400 font-semibold">on post "{c.discussionTitle}"</span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed bg-white p-2.5 rounded-xl border border-slate-100 mt-2 font-medium">
                            "{c.content}"
                          </p>
                        </div>
                        <div className="flex gap-2 flex-shrink-0">
                          <button
                            onClick={() => handleDeleteComment(c._id)}
                            className="p-2 rounded-xl bg-white border border-slate-200 text-red-500 hover:bg-red-50 hover:border-red-200 transition-all cursor-pointer"
                            title="Remove Content"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteComment(c._id)}
                            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:bg-slate-100 transition-all cursor-pointer"
                            title="Dismiss Flag"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                      <p className="text-sm font-semibold text-slate-700">No flags active!</p>
                      <p className="text-xs text-slate-400 mt-1">Community interaction health is excellent.</p>
                    </div>
                  )}
                </div>
              </GlassCard>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </DashboardLayout>
  );
}
