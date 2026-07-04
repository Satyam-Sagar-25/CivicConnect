import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Link, useParams, useNavigate } from "react-router";
import {
  ArrowLeft,
  MapPin,
  Clock,
  Share2,
  ChevronUp,
  Building2,
  CheckCircle2,
  Circle,
  AlertTriangle
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import GlassCard from "@/components/shared/GlassCard";
import StatusBadge from "@/components/shared/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import apiService from "@/services/api";

export default function IssueDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [issue, setIssue] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [hasSupported, setHasSupported] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Official actions state
  const [officialUpdateText, setOfficialUpdateText] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [officials, setOfficials] = useState([]);
  const [assignedOfficial, setAssignedOfficial] = useState("");
  const [assignedDepartment, setAssignedDepartment] = useState("");

  useEffect(() => {
    if (user?.role === 'admin') {
      const fetchOfficials = async () => {
        try {
          const res = await apiService.admin.users({ role: 'official' });
          if (res.success) {
            setOfficials(res.data);
          }
        } catch (err) {
          console.error("Error fetching officials:", err);
        }
      };
      fetchOfficials();
    }
  }, [user]);

  const handleVerify = async () => {
    if (!issue) return;
    try {
      const res = await apiService.issues.verify(issue._id);
      if (res.success) {
        setIssue(prev => ({ ...prev, verified: true }));
      }
    } catch (err) {
      console.error("Error verifying issue:", err);
    }
  };

  const handleDeleteIssue = async () => {
    if (!issue) return;
    if (window.confirm("Are you sure you want to delete this issue report?")) {
      try {
        const res = await apiService.issues.delete(issue._id);
        if (res.success) {
          navigate('/dashboard');
        }
      } catch (err) {
        console.error("Error deleting issue:", err);
      }
    }
  };

  const handleAssignChange = async (officialId, deptName) => {
    if (!issue) return;
    try {
      const res = await apiService.issues.update(issue._id, {
        assignedTo: officialId || null,
        department: deptName || null
      });
      if (res.success) {
        setIssue(prev => ({
          ...prev,
          assignedTo: res.data.assignedTo,
          department: res.data.department
        }));
        setAssignedOfficial(officialId || "");
        setAssignedDepartment(deptName || "");
        alert("Assignment updated successfully.");
      }
    } catch (err) {
      console.error("Error assigning issue:", err);
      alert(err.response?.data?.message || "Failed to update assignment.");
    }
  };

  const fetchIssueDetails = useCallback(async () => {
    try {
      const res = await apiService.issues.getById(id);
      if (res.success) {
        setIssue(res.data);
        setSelectedStatus(res.data.status);
        setAssignedOfficial(res.data.assignedTo?._id || res.data.assignedTo || "");
        setAssignedDepartment(res.data.department || "");
        if (user && res.data.supporters) {
          // Check if current user is in the supporters list
          const supported = res.data.supporters.some(
            (sup) => (sup._id || sup) === user._id
          );
          setHasSupported(supported);
        }
      }
    } catch (err) {
      console.error("Error loading issue details:", err);
      setError("Failed to load issue details.");
    } finally {
      setLoading(false);
    }
  }, [id, user]);

  useEffect(() => {
    if (id) {
      fetchIssueDetails();
    }
  }, [id, fetchIssueDetails]);

  const handleSupport = async () => {
    if (!issue) return;
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const res = await apiService.issues.toggleSupport(issue._id);
      if (res.success) {
        setHasSupported(res.data.supported);
        setIssue(prev => ({
          ...prev,
          votes: res.data.votes,
          supporters: res.data.supported 
            ? [...(prev.supporters || []), user]
            : (prev.supporters || []).filter(s => (s._id || s) !== user._id)
        }));
      }
    } catch (err) {
      console.error("Error toggling support:", err);
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !issue) return;
    
    try {
      const res = await apiService.issues.addComment(issue._id, commentText);
      if (res.success) {
        setCommentText("");
        // Reload comments dynamically
        setIssue(prev => ({
          ...prev,
          comments: [res.data, ...(prev.comments || [])]
        }));
      }
    } catch (err) {
      console.error("Error posting comment:", err);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!issue) return;
    setUpdatingStatus(true);
    try {
      const res = await apiService.issues.update(issue._id, { status: newStatus });
      if (res.success) {
        setIssue(prev => ({ ...prev, status: res.data.status }));
        setSelectedStatus(res.data.status);
      }
    } catch (err) {
      console.error("Error changing status:", err);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAddOfficialUpdate = async (e) => {
    e.preventDefault();
    if (!officialUpdateText.trim() || !issue) return;
    
    try {
      const res = await apiService.issues.addOfficialUpdate(issue._id, officialUpdateText);
      if (res.success) {
        setOfficialUpdateText("");
        fetchIssueDetails(); // Reload issue data
      }
    } catch (err) {
      console.error("Error adding official update:", err);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="min-h-[50vh] flex flex-col items-center justify-center">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
            <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-slate-500 text-sm mt-4 font-medium animate-pulse">Loading issue details...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !issue) {
    return (
      <DashboardLayout>
        <div className="min-h-[50vh] flex flex-col items-center justify-center text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
          <h2 className="text-lg font-bold text-slate-800">Issue Not Found</h2>
          <p className="text-slate-500 mt-1 max-w-sm">The issue you are looking for might have been removed or is unavailable.</p>
          <Link to="/dashboard" className="mt-4 px-4 py-2 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-colors">
            Back to Dashboard
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  // Format date helper
  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  const timelineSteps = [
    { label: "Reported", done: true, time: formatDate(issue.createdAt) },
    { label: "Under Review", done: issue.status !== "pending", time: formatDate(issue.updatedAt && issue.status !== "pending" ? issue.updatedAt : "") },
    { label: "In Progress", done: issue.status === "in-progress" || issue.status === "resolved", time: "" },
    { label: "Resolved", done: issue.status === "resolved", time: issue.status === "resolved" ? "Complete" : "" }
  ];

  const isOfficialOrAdmin = user?.role === "official" || user?.role === "admin";

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-4 mb-6">
          <Link to="/dashboard" className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center hover:bg-slate-50 transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-500" />
          </Link>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-display text-2xl font-semibold text-slate-800">Issue {issue.issueNumber || issue.id}</h1>
              <StatusBadge status={issue.status} />
              {issue.verified && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
                  Verified
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <GlassCard className="overflow-hidden">
              <img src={issue.image || "/images/hero-city.jpg"} alt={issue.title} className="w-full h-64 object-cover" />
              <div className="p-6">
                <h2 className="font-display text-xl font-semibold text-slate-800 mb-2">{issue.title}</h2>
                <p className="text-slate-600 leading-relaxed mb-4">{issue.description}</p>
                <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-primary" />
                    {issue.location}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-primary" />
                    {formatDate(issue.createdAt)}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    issue.severity === "high" ? "bg-red-100 text-red-600" : 
                    issue.severity === "medium" ? "bg-amber-100 text-amber-600" : 
                    "bg-emerald-100 text-emerald-600"
                  }`}>
                    {issue.severity} priority
                  </span>
                </div>
              </div>
            </GlassCard>

            {/* Timeline */}
            <GlassCard className="p-6">
              <h3 className="font-display font-semibold text-slate-800 mb-4">Progress Timeline</h3>
              <div className="space-y-0">
                {timelineSteps.map((step, i) => (
                  <div key={step.label} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step.done ? "bg-primary text-white" : "bg-slate-100 text-slate-400"}`}>
                        {step.done ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                      </div>
                      {i < timelineSteps.length - 1 && <div className={`w-0.5 h-10 ${step.done ? "bg-primary" : "bg-slate-200"}`} />}
                    </div>
                    <div className="pt-1">
                      <p className={`font-medium ${step.done ? "text-slate-800" : "text-slate-400"}`}>{step.label}</p>
                      {step.time && <p className="text-xs text-slate-400 mt-0.5">{step.time}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Comments */}
            <GlassCard className="p-6">
              <h3 className="font-display font-semibold text-slate-800 mb-4">Community Comments</h3>
              <div className="space-y-4 mb-6">
                {issue.comments && issue.comments.length > 0 ? (
                  issue.comments.map((cmt) => (
                    <motion.div
                      key={cmt._id || cmt.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex gap-3 p-3 rounded-xl bg-slate-50"
                    >
                      <img src={cmt.user.avatar} alt="" className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm text-slate-800">{cmt.user.name}</span>
                          <span className="text-xs text-slate-400">{formatDate(cmt.createdAt)}</span>
                        </div>
                        <p className="text-sm text-slate-600 mt-1">{cmt.content}</p>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <p className="text-sm text-slate-400 text-center py-4">No comments yet. Be the first to comment!</p>
                )}
              </div>
              
              {user ? (
                <form onSubmit={handlePostComment} className="flex gap-3">
                  <img src={user?.avatar || "/images/avatar-default.jpg"} alt="" className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Add a comment..."
                      className="flex-1 px-4 py-2 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                    />
                    <button type="submit" className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-colors cursor-pointer">
                      Post
                    </button>
                  </div>
                </form>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
                  <p className="text-sm text-slate-500 font-medium">
                    Please <Link to="/login" className="text-primary hover:underline font-semibold">login</Link> to post comments.
                  </p>
                </div>
              )}
            </GlassCard>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Actions */}
            <GlassCard className="p-5">
              <div className="space-y-3">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSupport}
                  className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all cursor-pointer ${
                    hasSupported ? "bg-emerald-500 text-white" : "bg-primary text-white hover:bg-primary-dark shadow-glow"
                  }`}
                >
                  <ChevronUp className="w-5 h-5" />
                  {hasSupported ? "Supported" : "Support Issue"}
                </motion.button>
                <div className="flex gap-2">
                  <button className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors text-sm cursor-pointer">
                    <Share2 className="w-4 h-4" /> Share
                  </button>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
                <span className="text-slate-500 font-medium">{issue.votes || issue.supporters?.length || 0} supporters</span>
                <span className="text-slate-500 font-medium">{(issue.comments && issue.comments.length) || 0} comments</span>
              </div>
            </GlassCard>

            {/* Reporter */}
            <GlassCard className="p-5">
              <h3 className="font-display font-semibold text-slate-800 mb-3">Reported by</h3>
              <div className="flex items-center gap-3">
                <img src={issue.reportedBy.avatar} alt="" className="w-12 h-12 rounded-full object-cover" />
                <div>
                  <p className="font-medium text-slate-800">{issue.reportedBy.name}</p>
                  <p className="text-xs text-slate-500">Community Score: {issue.reportedBy.communityScore || 0}</p>
                </div>
              </div>
            </GlassCard>

            {/* Citizen Manage Card */}
            {user && (user._id === (issue.reportedBy?._id || issue.reportedBy)) && !issue.assignedTo && (issue.status === "reported" || issue.status === "pending") && (
              <GlassCard className="p-5 border border-red-200/50">
                <h3 className="font-display font-semibold text-slate-800 text-sm mb-3">Manage Your Report</h3>
                <button
                  onClick={handleDeleteIssue}
                  className="w-full py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-semibold text-sm transition-colors cursor-pointer text-center"
                >
                  Delete Issue Report
                </button>
              </GlassCard>
            )}

            {/* Moderator Actions Card */}
            {(user?.role === 'moderator' || user?.role === 'admin') && (
              <GlassCard className="p-5 border border-emerald-200/50">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <h3 className="font-display font-semibold text-slate-800 text-sm">Moderation Actions</h3>
                </div>
                {!issue.verified ? (
                  <button
                    onClick={handleVerify}
                    className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    Verify Issue
                  </button>
                ) : (
                  <p className="text-sm text-emerald-600 font-semibold text-center flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> This report is verified.
                  </p>
                )}
              </GlassCard>
            )}

            {/* Official Portal / Admin Controls */}
            {isOfficialOrAdmin && (
              <GlassCard className="p-5 border border-primary/20">
                <div className="flex items-center gap-2 mb-4">
                  <Building2 className="w-4.5 h-4.5 text-primary" />
                  <h3 className="font-display font-semibold text-slate-800 text-sm">Official Actions</h3>
                </div>

                 <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Change Status</label>
                    <div className="grid grid-cols-2 gap-2">
                      {["under-review", "in-progress", "resolved", "rejected"].map((statusOption) => (
                        <button
                          key={statusOption}
                          type="button"
                          disabled={updatingStatus}
                          onClick={() => handleStatusChange(statusOption)}
                          className={`py-1.5 px-2 rounded-lg text-xs font-semibold border text-center capitalize cursor-pointer transition-all ${
                            selectedStatus === statusOption 
                              ? "bg-primary text-white border-primary" 
                              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          {statusOption.replace("-", " ")}
                        </button>
                      ))}
                    </div>
                  </div>

                  {user?.role === "admin" && (
                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Assign Department</label>
                        <select
                          value={assignedDepartment}
                          onChange={(e) => handleAssignChange(assignedOfficial, e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs outline-none focus:border-primary text-slate-600 font-semibold cursor-pointer"
                        >
                          <option value="">Unassigned</option>
                          <option value="Roads">Roads & Infrastructure</option>
                          <option value="Sanitation">Sanitation & Waste</option>
                          <option value="Electricity">Electricity & Power</option>
                          <option value="Drainage">Drainage & Sewage</option>
                          <option value="Water Supply">Water Supply</option>
                          <option value="Parks">Parks & Recreation</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Assign Official Head</label>
                        <select
                          value={assignedOfficial}
                          onChange={(e) => handleAssignChange(e.target.value, assignedDepartment)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs outline-none focus:border-primary text-slate-600 font-semibold cursor-pointer"
                        >
                          <option value="">Unassigned</option>
                          {officials.map((o) => (
                            <option key={o._id} value={o._id}>{o.name} ({o.department || "No Dept"})</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleAddOfficialUpdate} className="pt-2 border-t border-slate-100">
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Add Progress Update</label>
                    <textarea
                      value={officialUpdateText}
                      onChange={(e) => setOfficialUpdateText(e.target.value)}
                      placeholder="Enter status update details..."
                      rows={3}
                      className="w-full p-2.5 rounded-lg border border-slate-200 text-xs bg-white outline-none resize-none"
                    />
                    <button type="submit" className="w-full mt-2 py-2 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary-dark transition-colors cursor-pointer">
                      Post Progress Update
                    </button>
                  </form>
                </div>
              </GlassCard>
            )}

            {/* Official Updates Timeline list */}
            {issue.updates && issue.updates.length > 0 && (
              <GlassCard className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Building2 className="w-4 h-4 text-primary" />
                  <h3 className="font-display font-semibold text-slate-800">Official Updates</h3>
                </div>
                <div className="space-y-4">
                  {issue.updates.map((update, idx) => (
                    <div key={update._id || idx} className="flex gap-3">
                      <div className="w-2 h-2 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm text-slate-700 font-medium">{update.content}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{formatDate(update.createdAt || update.timestamp)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            )}
          </div>
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
