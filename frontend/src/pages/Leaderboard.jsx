import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Trophy,
  Search,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  User,
  Shield,
  Building2,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Award
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import GlassCard from "@/components/shared/GlassCard";
import apiService from "@/services/api";

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [sortBy, setSortBy] = useState("communityScore");
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, pages: 1 });
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Debouncing search value
  const [debouncedSearch, setDebouncedSearch] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1); // Reset to page 1 on new search query
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [roleFilter, sortBy]);

  const loadLeaderboardData = async (showRefreshIndicator = false) => {
    if (showRefreshIndicator) setIsRefreshing(true);
    setLoading(true);
    try {
      const res = await apiService.users.getLeaderboard({
        page: currentPage,
        limit: 10,
        search: debouncedSearch,
        role: roleFilter,
        sortBy
      });

      if (res.success) {
        setLeaderboard(res.data);
        if (res.pagination) {
          setPagination(res.pagination);
        }
      }
    } catch (err) {
      console.error("Error loading leaderboard data:", err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadLeaderboardData();
  }, [currentPage, debouncedSearch, roleFilter, sortBy]);

  const handleRefresh = () => {
    loadLeaderboardData(true);
  };

  // Helper to render role badge
  const renderRoleBadge = (role) => {
    const config = {
      admin: { label: "Admin", color: "bg-red-50 text-red-600 border-red-100", icon: Shield },
      moderator: { label: "Moderator", color: "bg-emerald-50 text-emerald-600 border-emerald-100", icon: Shield },
      official: { label: "Official", color: "bg-amber-50 text-amber-600 border-amber-100", icon: Building2 },
      citizen: { label: "Citizen", color: "bg-blue-50 text-blue-600 border-blue-100", icon: User }
    };
    const current = config[role] || config.citizen;
    const Icon = current.icon;
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${current.color}`}>
        <Icon className="w-3.5 h-3.5" />
        {current.label}
      </span>
    );
  };

  // Split top 3 podium lists
  const podiumUsers = currentPage === 1 ? leaderboard.slice(0, 3) : [];
  const tableUsers = currentPage === 1 ? leaderboard.slice(3) : leaderboard;

  // Podium order representation (Rank 2, Rank 1, Rank 3)
  const podiumOrder = [];
  if (podiumUsers[1]) podiumOrder.push({ ...podiumUsers[1], type: "silver" });
  if (podiumUsers[0]) podiumOrder.push({ ...podiumUsers[0], type: "gold" });
  if (podiumUsers[2]) podiumOrder.push({ ...podiumUsers[2], type: "bronze" });

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 mb-8">
        {/* Title Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold text-slate-800 flex items-center gap-2">
              <Trophy className="w-8 h-8 text-amber-500" /> Community Leaderboard
            </h1>
            <p className="text-slate-500 mt-1">Recognizing outstanding contributions to our community</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="self-start sm:self-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 active:scale-[0.98] transition-all disabled:opacity-50 font-medium cursor-pointer"
          >
            <RotateCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {/* Filter Controls Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search users by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-slate-700 font-medium placeholder-slate-400"
            />
          </div>

          {/* Sort Selection */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-slate-700 font-medium"
            >
              <option value="communityScore">Sort by Points</option>
              <option value="issuesReported">Sort by Issues Reported</option>
              <option value="issuesResolved">Sort by Issues Resolved</option>
              <option value="eventsJoined">Sort by Volunteer Events</option>
            </select>
          </div>

          {/* Role Filter Selection */}
          <div className="relative">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-slate-700 font-medium"
            >
              <option value="all">All Roles</option>
              <option value="citizen">Citizens</option>
              <option value="official">Municipal Officials</option>
              <option value="moderator">Moderators</option>
              <option value="admin">Administrators</option>
            </select>
          </div>
        </div>

        {/* Podium Display for Page 1 */}
        {currentPage === 1 && podiumUsers.length > 0 && (
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 mt-4 mb-2">
            {podiumOrder.map((entry) => {
              const cardClass =
                entry.type === "gold"
                  ? "border-amber-300 bg-gradient-to-b from-amber-50/40 to-white/80 shadow-glow shadow-amber-500/10 ring-2 ring-amber-400/20"
                  : entry.type === "silver"
                    ? "border-slate-200 bg-white/70"
                    : "border-orange-200 bg-white/70";

              const colorClass =
                entry.type === "gold"
                  ? "text-amber-500"
                  : entry.type === "silver"
                    ? "text-slate-400"
                    : "text-orange-600";

              const rankBorderClass =
                entry.type === "gold"
                  ? "border-amber-400 text-amber-500 ring-2 ring-amber-400/10"
                  : entry.type === "silver"
                    ? "border-slate-300 text-slate-500"
                    : "border-orange-300 text-orange-600";

              const avatarRingClass =
                entry.type === "gold"
                  ? "border-amber-400 ring-4 ring-amber-400/10"
                  : entry.type === "silver"
                    ? "border-slate-300 ring-4 ring-slate-400/5"
                    : "border-orange-300 ring-4 ring-orange-400/5";

              return (
                <motion.div
                  key={entry.user.id || entry.user._id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 100 }}
                  className={`w-full md:w-64 h-[350px] rounded-2xl border p-6 flex flex-col items-center justify-between backdrop-blur-md relative ${cardClass}`}
                  style={{ boxSizing: "border-box" }}
                >
                  {/* Top Section Stack */}
                  <div className="flex flex-col items-center w-full">
                    {/* Avatar Wrapper with Rank Badge */}
                    <div className="relative">

                      {/* Floating Rank Badge Icon (Top-right corner of the avatar ring) */}
                      <div className={`absolute top-[-6px] right-[-6px] w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center border font-bold text-xs z-10 ${rankBorderClass}`}>
                        #{entry.rank}
                      </div>

                      {/* Decorative Circle Container for Avatar */}
                      <div className={`w-20 h-20 rounded-full bg-white/90 shadow-sm border flex items-center justify-center flex-shrink-0 ${avatarRingClass}`}>
                        <img
                          src={entry.user.avatar}
                          alt={entry.user.name}
                          className="w-16 h-16 rounded-full object-cover flex-shrink-0"
                          onError={(e) => {
                            e.target.src = "/images/avatar-default.jpg";
                          }}
                        />
                      </div>


                    </div>

                    {/* Name: Spacing mt-4 */}
                    <p className="mt-4 font-semibold text-slate-800 text-base text-center truncate max-w-full px-2">
                      {entry.user.name}
                    </p>

                    {/* Role: Spacing mt-2 */}
                    <div className="mt-2 flex justify-center">
                      {renderRoleBadge(entry.user.role)}
                    </div>
                  </div>

                  {/* Points breakdown: Spacing mt-5 */}
                  <div className="w-full bg-slate-50/60 p-3 rounded-xl border border-slate-100 flex flex-col items-center justify-center flex-shrink-0 mt-5">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Points</span>
                    <p className={`text-lg font-display font-bold ${colorClass} mt-0.5`}>{entry.points} pts</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Rankings Table / List */}
        <GlassCard className="overflow-hidden">
          {loading && leaderboard.length === 0 ? (
            <div className="p-12 flex flex-col items-center justify-center">
              <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4" />
              <p className="text-slate-500 font-medium">Loading rankings...</p>
            </div>
          ) : leaderboard.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    <th className="px-6 py-4">Rank</th>
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4 text-center">Score</th>
                    <th className="px-6 py-4 text-center">Issues</th>
                    <th className="px-6 py-4 text-center">Volunteer Events</th>
                    <th className="px-6 py-4">Badges</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <AnimatePresence mode="popLayout">
                    {tableUsers.map((entry) => (
                      <motion.tr
                        key={entry.user.id || entry.user._id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="hover:bg-slate-50/30 transition-colors"
                      >
                        {/* Rank */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${entry.rank === 1 ? "bg-amber-100 text-amber-700" :
                            entry.rank === 2 ? "bg-slate-100 text-slate-600" :
                              entry.rank === 3 ? "bg-orange-100 text-orange-700" :
                                "bg-slate-50 text-slate-400 border border-slate-100"
                            }`}>
                            {entry.rank}
                          </span>
                        </td>

                        {/* User Profile */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <img
                              src={entry.user.avatar}
                              alt={entry.user.name}
                              className="w-10 h-10 rounded-full object-cover flex-shrink-0 border border-slate-200"
                            />
                            <div className="flex flex-col min-w-0">
                              <span className="font-semibold text-slate-800 text-sm truncate">{entry.user.name}</span>
                              <span className="text-xs text-slate-400 truncate">{entry.user.email}</span>
                            </div>
                          </div>
                        </td>

                        {/* Role */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          {renderRoleBadge(entry.user.role)}
                        </td>

                        {/* Points Score */}
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <span className="inline-flex items-center gap-1 font-display font-bold text-primary text-base">
                            {entry.points}
                          </span>
                        </td>

                        {/* Issues Reported / Resolved */}
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <div className="flex items-center justify-center gap-4 text-xs text-slate-500 font-medium">
                            <span className="flex items-center gap-1.5" title="Issues Reported">
                              <AlertCircle className="w-3.5 h-3.5 text-blue-500" />
                              {entry.user.issuesReported || 0}
                            </span>
                            <span className="flex items-center gap-1.5" title="Issues Resolved">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                              {entry.user.issuesResolved || 0}
                            </span>
                          </div>
                        </td>

                        {/* Volunteer Events joined */}
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 font-semibold bg-purple-50 px-2.5 py-1 rounded-full border border-purple-100">
                            <Calendar className="w-3.5 h-3.5 text-purple-500" />
                            {entry.user.eventsJoined || 0}
                          </span>
                        </td>

                        {/* Badges */}
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-1.5 max-w-xs">
                            {entry.user.badges && entry.user.badges.length > 0 ? (
                              entry.user.badges.map((badge, idx) => (
                                <span
                                  key={idx}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider"
                                  style={{
                                    backgroundColor: `${badge.color}15`,
                                    color: badge.color,
                                    border: `1px solid ${badge.color}25`
                                  }}
                                >
                                  <Award className="w-3 h-3" />
                                  {badge.name}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-slate-400 italic">No badges earned</span>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 flex flex-col items-center justify-center text-center">
              <Trophy className="w-12 h-12 text-slate-300 mb-3" />
              <p className="text-slate-700 font-semibold">No participants found</p>
              <p className="text-slate-400 text-sm mt-1">Try resetting filters or checking your search keywords.</p>
            </div>
          )}

          {/* Pagination Controls Footer */}
          {pagination.pages > 1 && (
            <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
              <span className="text-sm text-slate-500 font-medium">
                Page {pagination.page} of {pagination.pages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1 || loading}
                  className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-600" />
                </button>

                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setCurrentPage(p)}
                    disabled={loading}
                    className={`w-9 h-9 rounded-xl font-semibold text-sm transition-all cursor-pointer ${currentPage === p
                      ? "bg-primary text-white shadow-glow"
                      : "border border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
                      }`}
                  >
                    {p}
                  </button>
                ))}

                <button
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, pagination.pages))}
                  disabled={currentPage === pagination.pages || loading}
                  className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </button>
              </div>
            </div>
          )}
        </GlassCard>
      </div>
    </DashboardLayout>
  );
}
