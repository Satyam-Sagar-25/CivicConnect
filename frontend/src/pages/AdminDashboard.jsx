import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  Activity,
  Download,
  Calendar,
  ChevronRight,
  Shield,
  Building2,
  X,
  Plus,
  Search,
  Check,
  AlertTriangle,
  Loader2,
  Trash2,
  Edit2
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import GlassCard from "@/components/shared/GlassCard";
import AnimatedCounter from "@/components/shared/AnimatedCounter";
import apiService from "@/services/api";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalRegisteredUsers: 0,
    totalCitizens: 0,
    totalOfficials: 0,
    totalModerators: 0,
    totalAdmins: 0,
    totalIssues: 0,
    resolved: 0,
    inProgress: 0,
    pendingIssues: 0,
    resolutionRate: 0,
    activeCitizens: 0,
    categoryStats: [],
    chartData: [],
    areaChartData: [],
    departmentStats: []
  });
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // 'role', 'department', 'ai'

  // Role Management State
  const [usersList, setUsersList] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [roleSearch, setRoleSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [userUpdatingId, setUserUpdatingId] = useState(null);
  const [roleMessage, setRoleMessage] = useState("");

  // Department Management State
  const [departmentsList, setDepartmentsList] = useState([]);
  const [loadingDepts, setLoadingDepts] = useState(false);
  const [showDeptForm, setShowDeptForm] = useState(false);
  const [deptForm, setDeptForm] = useState({ id: "", name: "", code: "", description: "", head: "" });
  const [officialsList, setOfficialsList] = useState([]);
  const [deptMessage, setDeptMessage] = useState("");
  const [deptError, setDeptError] = useState("");

  // AI Analytics State
  const [aiStats, setAiStats] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);

  const fetchAdminStats = async () => {
    setLoading(true);
    try {
      const res = await apiService.admin.getStats();
      if (res.success) {
        setStats(res.data);
      }
    } catch (err) {
      console.error("Error loading admin stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const handleExport = async (type) => {
    setExporting(true);
    setExportDropdownOpen(false);
    try {
      const response = await apiService.admin.exportData(type);
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${type}_export_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      console.error("Export failed:", err);
      alert("Failed to export data. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  // 1. Role Management Functions
  const loadUsersForRole = async () => {
    setLoadingUsers(true);
    try {
      const res = await apiService.admin.getUsers({ search: roleSearch, role: roleFilter });
      if (res.success) {
        setUsersList(res.data);
      }
    } catch (err) {
      console.error("Failed to load users:", err);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    if (activeModal === 'role') {
      loadUsersForRole();
    }
  }, [activeModal, roleFilter, roleSearch]);

  const handleUserRoleChange = async (userId, newRole, newDept = null) => {
    setUserUpdatingId(userId);
    setRoleMessage("");
    try {
      const res = await apiService.admin.updateUserRole(userId, newRole, newDept);
      if (res.success) {
        setRoleMessage("User role updated successfully!");
        setUsersList(prev => prev.map(u => u._id === userId ? { ...u, role: newRole, department: newDept } : u));
        setTimeout(() => setRoleMessage(""), 3000);
      }
    } catch (err) {
      console.error("Failed to update role:", err);
      alert("Failed to update user role.");
    } finally {
      setUserUpdatingId(null);
    }
  };

  // 2. Department Management Functions
  const loadDepartments = async () => {
    setLoadingDepts(true);
    try {
      const [deptRes, officialsRes] = await Promise.all([
        apiService.admin.getDepartments(),
        apiService.admin.getUsers({ role: 'official' })
      ]);
      if (deptRes.success) setDepartmentsList(deptRes.data);
      if (officialsRes.success) setOfficialsList(officialsRes.data);
    } catch (err) {
      console.error("Failed to load departments:", err);
    } finally {
      setLoadingDepts(false);
    }
  };

  useEffect(() => {
    if (activeModal === 'department') {
      loadDepartments();
    }
  }, [activeModal]);

  const handleSaveDepartment = async (e) => {
    e.preventDefault();
    setDeptMessage("");
    setDeptError("");
    if (!deptForm.name || !deptForm.code) {
      setDeptError("Name and Code are required.");
      return;
    }

    try {
      let res;
      if (deptForm.id) {
        res = await apiService.admin.updateDepartment(deptForm.id, {
          name: deptForm.name,
          code: deptForm.code,
          description: deptForm.description,
          head: deptForm.head || null
        });
      } else {
        res = await apiService.admin.createDepartment({
          name: deptForm.name,
          code: deptForm.code,
          description: deptForm.description,
          head: deptForm.head || null
        });
      }

      if (res.success) {
        setDeptMessage(deptForm.id ? "Department updated successfully!" : "Department created successfully!");
        setDeptForm({ id: "", name: "", code: "", description: "", head: "" });
        setShowDeptForm(false);
        loadDepartments();
        setTimeout(() => setDeptMessage(""), 3000);
      }
    } catch (err) {
      console.error("Failed to save department:", err);
      setDeptError(err.response?.data?.message || "Failed to save department.");
    }
  };

  const handleDeleteDepartment = async (deptId) => {
    if (window.confirm("Are you sure you want to delete this department?")) {
      try {
        const res = await apiService.admin.deleteDepartment(deptId);
        if (res.success) {
          setDeptMessage("Department deleted successfully!");
          loadDepartments();
          setTimeout(() => setDeptMessage(""), 3000);
        }
      } catch (err) {
        console.error("Failed to delete department:", err);
        alert("Failed to delete department.");
      }
    }
  };

  // 3. AI Analytics Functions
  const loadAIStats = async () => {
    setLoadingAI(true);
    try {
      const res = await apiService.admin.getAIStats();
      if (res.success) {
        setAiStats(res.data);
      }
    } catch (err) {
      console.error("Failed to load AI stats:", err);
    } finally {
      setLoadingAI(false);
    }
  };

  useEffect(() => {
    if (activeModal === 'ai') {
      loadAIStats();
    }
  }, [activeModal]);

  const kpis = [
    { label: "Total Citizens", value: stats.totalCitizens, icon: Users, color: "#3b82f6", bg: "bg-blue-50" },
    { label: "Issues Reported", value: stats.totalIssues, icon: AlertCircle, color: "#f59e0b", bg: "bg-amber-50" },
    { label: "Pending Issues", value: stats.pendingIssues || 0, icon: AlertTriangle, color: "#ef4444", bg: "bg-red-50" },
    { label: "Issues Resolved", value: stats.resolved, icon: CheckCircle2, color: "#10b981", bg: "bg-emerald-50" },
    { label: "Resolution Rate", value: stats.resolutionRate, icon: TrendingUp, color: "#8b5cf6", bg: "bg-purple-50", suffix: "%" },
    { label: "Active Today", value: stats.activeCitizens, icon: Activity, color: "#ef4444", bg: "bg-red-50" }
  ];

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-semibold text-slate-800">Admin Dashboard</h1>
            <p className="text-slate-500 mt-1">Platform overview and analytics</p>
          </div>
          <div className="flex items-center gap-3 relative">
            <span className="text-sm text-slate-500 flex items-center gap-1 font-medium mr-2">
              <Calendar className="w-4 h-4" />
              Live Platform Analytics
            </span>
            <div className="relative">
              <button 
                onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
                disabled={exporting}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {exporting ? (
                  <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                Export Data
              </button>
              
              <AnimatePresence>
                {exportDropdownOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-2xl shadow-xl z-50 p-1.5"
                  >
                    {[
                      { label: "Export Issues Report", type: "issues" },
                      { label: "Export Users Directory", type: "users" },
                      { label: "Export Departments", type: "departments" }
                    ].map(opt => (
                      <button
                        key={opt.type}
                        onClick={() => handleExport(opt.type)}
                        className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-slate-50 text-xs font-semibold text-slate-600 hover:text-slate-800 transition-colors cursor-pointer"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
          {kpis.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <GlassCard className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                    <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
                  </div>
                </div>
                <p className="text-2xl font-display font-bold text-slate-800">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix || ""} />
                </p>
                <p className="text-xs text-slate-500 font-semibold">{stat.label}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {loading ? (
          <div className="min-h-[50vh] flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-500 text-xs mt-4 font-semibold animate-pulse">Aggregating platform metrics...</p>
          </div>
        ) : (
          <>
            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="lg:col-span-2"
              >
                <GlassCard className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display font-semibold text-slate-800">Resolution Trend</h3>
                    <select className="text-xs border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-600 outline-none font-semibold">
                      <option>This Week</option>
                      <option>This Month</option>
                    </select>
                  </div>
                  <ResponsiveContainer width="100%" height={260}>
                    <AreaChart data={stats.chartData}>
                      <defs>
                        <linearGradient id="adminIssues" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="adminResolved" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
                      <Area type="monotone" dataKey="issues" stroke="#3b82f6" strokeWidth={2} fill="url(#adminIssues)" />
                      <Area type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={2} fill="url(#adminResolved)" />
                    </AreaChart>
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
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie data={stats.categoryStats} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" stroke="none">
                        {stats.categoryStats.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2 mt-2">
                    {stats.categoryStats.map((item) => (
                      <div key={item.name} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                          <span className="text-xs text-slate-600 font-semibold">{item.name}</span>
                        </div>
                        <span className="text-xs font-semibold text-slate-800">{item.value}%</span>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </motion.div>
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <GlassCard className="p-5">
                  <h3 className="font-display font-semibold text-slate-800 mb-4">Issues by Area</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={stats.areaChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
                      <Bar dataKey="issues" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </GlassCard>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <GlassCard className="p-5">
                  <h3 className="font-display font-semibold text-slate-800 mb-4">Department Performance</h3>
                  <div className="space-y-4">
                    {stats.departmentStats.map((dept, i) => (
                      <motion.div
                        key={dept.department}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.7 + i * 0.1 }}
                        className="flex items-center gap-4"
                      >
                        <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                          <Building2 className="w-5 h-5 text-slate-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-semibold text-slate-700">{dept.department}</span>
                            <span className="text-xs text-slate-500 font-medium">{dept.resolved} resolved</span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${(dept.resolved / Math.max(dept.assigned + dept.resolved, 1)) * 100}%` }}
                              transition={{ delay: 0.8 + i * 0.1, duration: 0.8 }}
                              className="h-full bg-primary rounded-full"
                            />
                          </div>
                        </div>
                        <span className="text-sm font-semibold text-slate-700 flex-shrink-0">{dept.avgResolution}d</span>
                      </motion.div>
                    ))}
                  </div>
                </GlassCard>
              </motion.div>
            </div>
          </>
        )}

        {/* Management Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { title: "Role Management", id: "role", desc: "Manage user roles and permissions", icon: Shield, count: "Admin" },
            { title: "Department Management", id: "department", desc: "Configure departments and workflows", icon: Building2, count: "6 depts" },
            { title: "AI Analytics", id: "ai", desc: "View AI insights and predictions", icon: Activity, count: "Active" }
          ].map((card, i) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + i * 0.1 }}
              onClick={() => setActiveModal(card.id)}
            >
              <GlassCard hover className="p-5 cursor-pointer h-full">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <card.icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full font-bold">{card.count}</span>
                </div>
                <h4 className="font-display font-semibold text-slate-800 mb-1">{card.title}</h4>
                <p className="text-sm text-slate-500 font-medium leading-relaxed">{card.desc}</p>
                <div className="flex items-center gap-1 mt-3 text-primary text-sm font-semibold">
                  Manage <ChevronRight className="w-4 h-4" />
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Role Management Modal */}
      <AnimatePresence>
        {activeModal === "role" && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setActiveModal(null)} />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden relative z-10 p-6 flex flex-col max-h-[85vh]"
            >
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-primary" />
                  <h3 className="font-display font-semibold text-lg text-slate-800">Role Management</h3>
                </div>
                <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {roleMessage && (
                <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 text-sm font-semibold flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  {roleMessage}
                </div>
              )}

              {/* Role Stats Row */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-5">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-center">
                  <p className="text-lg font-bold text-slate-800">{stats.totalRegisteredUsers || 0}</p>
                  <p className="text-[9px] font-bold text-slate-500 uppercase">Total Users</p>
                </div>
                <div className="p-3 rounded-2xl bg-blue-50/50 border border-blue-100 text-center">
                  <p className="text-lg font-bold text-blue-600">{stats.totalCitizens || 0}</p>
                  <p className="text-[9px] font-bold text-slate-500 uppercase">Citizens</p>
                </div>
                <div className="p-3 rounded-2xl bg-amber-50/50 border border-amber-100 text-center">
                  <p className="text-lg font-bold text-amber-600">{stats.totalOfficials || 0}</p>
                  <p className="text-[9px] font-bold text-slate-500 uppercase">Officials</p>
                </div>
                <div className="p-3 rounded-2xl bg-purple-50/50 border border-purple-100 text-center">
                  <p className="text-lg font-bold text-purple-600">{stats.totalModerators || 0}</p>
                  <p className="text-[9px] font-bold text-slate-500 uppercase">Moderators</p>
                </div>
                <div className="p-3 rounded-2xl bg-rose-50/50 border border-rose-100 text-center">
                  <p className="text-lg font-bold text-rose-600">{stats.totalAdmins || 0}</p>
                  <p className="text-[9px] font-bold text-slate-500 uppercase">Admins</p>
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={roleSearch}
                    onChange={(e) => setRoleSearch(e.target.value)}
                    placeholder="Search users by name or email..."
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-xs"
                  />
                </div>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-semibold outline-none"
                >
                  <option value="">All Roles</option>
                  <option value="citizen">Citizen</option>
                  <option value="official">Official</option>
                  <option value="moderator">Moderator</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              {/* Users List */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {loadingUsers ? (
                  <div className="py-12 flex justify-center items-center">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : usersList.length > 0 ? (
                  usersList.map(usr => (
                    <div key={usr._id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img src={usr.avatar || "/images/avatar-default.jpg"} alt="" className="w-8 h-8 rounded-full object-cover" />
                        <div>
                          <p className="text-xs font-bold text-slate-800">{usr.name}</p>
                          <p className="text-[10px] text-slate-400 font-semibold">{usr.email}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <select
                          value={usr.role}
                          onChange={(e) => handleUserRoleChange(usr._id, e.target.value, usr.department)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 text-xs font-medium outline-none"
                        >
                          <option value="citizen">Citizen</option>
                          <option value="official">Official</option>
                          <option value="moderator">Moderator</option>
                          <option value="admin">Admin</option>
                        </select>

                        {usr.role === 'official' && (
                          <select
                            value={usr.department || ""}
                            onChange={(e) => handleUserRoleChange(usr._id, 'official', e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 text-xs font-medium outline-none"
                          >
                            <option value="">No Department</option>
                            <option value="Road & Pothole Department">Road & Pothole Department</option>
                            <option value="Road Damage Department">Road Damage Department</option>
                            <option value="Sanitation & Waste Management">Sanitation & Waste Management</option>
                            <option value="Drainage & Sewerage">Drainage & Sewerage</option>
                            <option value="Street Lighting Department">Street Lighting Department</option>
                            <option value="Water Supply Department">Water Supply Department</option>
                            <option value="Parks & Public Spaces">Parks & Public Spaces</option>
                            <option value="Traffic & Public Safety">Traffic & Public Safety</option>
                            <option value="Public Infrastructure">Public Infrastructure</option>
                            <option value="Electrical Maintenance">Electrical Maintenance</option>
                            <option value="Other Civic Departments">Other Civic Departments</option>
                          </select>
                        )}
                        
                        {userUpdatingId === usr._id && (
                          <Loader2 className="w-4 h-4 animate-spin text-primary" />
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-xs text-slate-400 py-12">No users found.</p>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Department Management Modal */}
      <AnimatePresence>
        {activeModal === "department" && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setActiveModal(null)} />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden relative z-10 p-6 flex flex-col max-h-[85vh]"
            >
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-primary" />
                  <h3 className="font-display font-semibold text-lg text-slate-800">Department Management</h3>
                </div>
                <button 
                  onClick={() => {
                    setActiveModal(null);
                    setShowDeptForm(false);
                    setDeptForm({ id: "", name: "", code: "", description: "", head: "" });
                  }} 
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {deptMessage && (
                <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 text-xs font-semibold flex items-center gap-2 flex-shrink-0 animate-pulse">
                  <Check className="w-4 h-4" />
                  {deptMessage}
                </div>
              )}

              {deptError && (
                <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-semibold flex items-center gap-2 flex-shrink-0">
                  <AlertTriangle className="w-4 h-4" />
                  {deptError}
                </div>
              )}

              {showDeptForm ? (
                /* Department Creation / Editing Form */
                <form onSubmit={handleSaveDepartment} className="space-y-4 overflow-y-auto pr-1">
                  <h4 className="font-semibold text-sm text-slate-800 mb-3">{deptForm.id ? "Edit Department" : "Create New Department"}</h4>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">Department Name</label>
                    <input
                      type="text"
                      required
                      value={deptForm.name}
                      onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                      placeholder="e.g. Roads & Transport Division"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">Department Code</label>
                      <input
                        type="text"
                        required
                        value={deptForm.code}
                        onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
                        placeholder="e.g. roads"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">Department Head (Official)</label>
                      <select
                        value={deptForm.head}
                        onChange={(e) => setDeptForm({ ...deptForm, head: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-xs"
                      >
                        <option value="">No Head Assigned</option>
                        {officialsList.map(off => (
                          <option key={off._id} value={off._id}>{off.name} ({off.email})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">Description</label>
                    <textarea
                      value={deptForm.description}
                      onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                      placeholder="Enter description of workflow or responsibility..."
                      rows={3}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-xs resize-none"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setShowDeptForm(false);
                        setDeptForm({ id: "", name: "", code: "", description: "", head: "" });
                      }}
                      className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 text-xs font-semibold text-white bg-primary hover:bg-primary-dark rounded-xl transition-colors cursor-pointer"
                    >
                      Save Department
                    </button>
                  </div>
                </form>
              ) : (
                /* Departments List View */
                <div className="flex-1 flex flex-col min-h-0">
                  <div className="flex items-center justify-between mb-4 flex-shrink-0">
                    <span className="text-xs text-slate-500 font-semibold">{departmentsList.length} Departments configured</span>
                    <button
                      onClick={() => setShowDeptForm(true)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Dept
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                    {loadingDepts ? (
                      <div className="py-12 flex justify-center items-center">
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                      </div>
                    ) : departmentsList.length > 0 ? (
                      departmentsList.map(dept => (
                        <div key={dept._id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="text-xs font-bold text-slate-800">{dept.name}</h4>
                              <span className="px-1.5 py-0.5 rounded-md bg-slate-200 text-[9px] font-bold text-slate-500 uppercase">{dept.code}</span>
                            </div>
                            <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{dept.description || "No description provided."}</p>
                            {dept.head && (
                              <div className="flex items-center gap-1.5 mt-2">
                                <img src={dept.head.avatar || "/images/avatar-default.jpg"} alt="" className="w-4 h-4 rounded-full object-cover" />
                                <span className="text-[10px] font-semibold text-slate-600">Head: {dept.head.name}</span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
                            <button
                              onClick={() => {
                                setDeptForm({
                                  id: dept._id,
                                  name: dept.name,
                                  code: dept.code,
                                  description: dept.description || "",
                                  head: dept.head?._id || ""
                                });
                                setShowDeptForm(true);
                              }}
                              className="p-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-100 text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
                              title="Edit"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteDepartment(dept._id)}
                              className="p-2 rounded-xl bg-red-50 hover:bg-red-100 border border-red-100 text-red-500 hover:text-red-700 transition-colors cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-center text-xs text-slate-400 py-12">No departments configured.</p>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AI Analytics Modal */}
      <AnimatePresence>
        {activeModal === "ai" && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setActiveModal(null)} />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden relative z-10 p-6 flex flex-col max-h-[85vh]"
            >
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-primary" />
                  <h3 className="font-display font-semibold text-lg text-slate-800">AI Analytics Insights</h3>
                </div>
                <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {loadingAI ? (
                <div className="py-24 flex flex-col justify-center items-center">
                  <Loader2 className="w-8 h-8 animate-spin text-primary mb-3" />
                  <p className="text-slate-400 text-xs font-semibold animate-pulse">Running AI statistical models...</p>
                </div>
              ) : aiStats ? (
                <div className="flex-1 overflow-y-auto space-y-6 pr-1">
                  {/* Cards Grid */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100 text-center">
                      <p className="text-2xl font-bold text-blue-600">{aiStats.totalWithAI}</p>
                      <p className="text-[10px] font-semibold text-slate-500 uppercase mt-0.5">AI Scanned Issues</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 text-center">
                      <p className="text-2xl font-bold text-emerald-600">{aiStats.overallAccuracy}%</p>
                      <p className="text-[10px] font-semibold text-slate-500 uppercase mt-0.5">Overall Match Accuracy</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 text-center">
                      <p className="text-2xl font-bold text-purple-600">{aiStats.severityAccuracy}%</p>
                      <p className="text-[10px] font-semibold text-slate-500 uppercase mt-0.5">Priority Predictions</p>
                    </div>
                  </div>

                  {/* Confidence Chart */}
                  <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50">
                    <h4 className="font-semibold text-xs text-slate-700 mb-3.5 uppercase tracking-wider">AI Detection Confidence by Category</h4>
                    <div className="space-y-3.5">
                      {aiStats.confidenceStats.map(stat => (
                        <div key={stat.category}>
                          <div className="flex items-center justify-between text-xs font-semibold mb-1">
                            <span className="text-slate-600">{stat.category}</span>
                            <span className="text-slate-800">{stat.avgConfidence}% confidence ({stat.count} issues)</span>
                          </div>
                          <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary rounded-full" 
                              style={{ width: `${stat.avgConfidence}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Classification Accuracy breakdown */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50 text-center">
                      <p className="text-lg font-bold text-slate-700">{aiStats.categoryAccuracy}%</p>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase mt-0.5">Category Match Rate</p>
                      <p className="text-[9px] text-slate-400 mt-1">Suggested category matches finalized department assignment</p>
                    </div>
                    <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50 text-center">
                      <p className="text-lg font-bold text-slate-700">{aiStats.severityAccuracy}%</p>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase mt-0.5">Severity Severity Match Rate</p>
                      <p className="text-[9px] text-slate-400 mt-1">AI predicted priority matched supervisor final review status</p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-center text-xs text-slate-400 py-12">No AI stats available.</p>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
