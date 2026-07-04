import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router";
import {
  Bell,
  CheckCheck,
  AlertCircle,
  Calendar,
  Award,
  MessageSquare,
  Clock
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import GlassCard from "@/components/shared/GlassCard";
import apiService from "@/services/api";

const filters = [
  { id: "all", label: "All" },
  { id: "issue", label: "Issues" },
  { id: "event", label: "Events" },
  { id: "badge", label: "Badges" },
  { id: "comment", label: "Comments" },
  { id: "system", label: "System" }
];

const iconMap = {
  issue: { icon: AlertCircle, color: "text-blue-500", bg: "bg-blue-50" },
  event: { icon: Calendar, color: "text-purple-500", bg: "bg-purple-50" },
  badge: { icon: Award, color: "text-amber-500", bg: "bg-amber-50" },
  comment: { icon: MessageSquare, color: "text-emerald-500", bg: "bg-emerald-50" },
  system: { icon: Bell, color: "text-slate-500", bg: "bg-slate-100" }
};

export default function Notifications() {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState("all");
  const [notificationsList, setNotificationsList] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await apiService.notifications.getNotifications(1, 100);
      if (res.success) {
        setNotificationsList(res.data);
      }
    } catch (err) {
      console.error("Error loading notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      const res = await apiService.notifications.markAsRead(id);
      if (res.success) {
        setNotificationsList(prev => 
          prev.map(n => n._id === id ? { ...n, read: true } : n)
        );
      }
    } catch (err) {
      console.error("Error marking notification as read:", err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await apiService.notifications.markAllAsRead();
      if (res.success) {
        setNotificationsList(prev => prev.map(n => ({ ...n, read: true })));
      }
    } catch (err) {
      console.error("Error marking all read:", err);
    }
  };

  const getCleanedLink = (link, type) => {
    if (!link) {
      if (type === 'issue') return '/dashboard';
      if (type === 'comment') return '/discussions';
      if (type === 'event') return '/events';
      if (type === 'badge') return '/profile';
      if (type === 'system') return '/dashboard';
      return '/dashboard';
    }

    if (link.startsWith('/issues/')) {
      const issueId = link.replace('/issues/', '').replace('#', '');
      return `/issues/${issueId}`;
    }

    if (link.startsWith('/events/')) {
      return '/events';
    }

    return link.replace('#', '');
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.read) {
      await handleMarkAsRead(notif._id || notif.id);
    }
    const target = getCleanedLink(notif.link, notif.type);
    navigate(target);
  };

  const filtered = activeFilter === "all" 
    ? notificationsList 
    : notificationsList.filter((n) => n.type === activeFilter);

  const unreadCount = notificationsList.filter((n) => !n.read).length;

  const groupedByDate = filtered.reduce((acc, n) => {
    const date = new Date(n.createdAt);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let key = "Earlier";
    if (date.toDateString() === today.toDateString()) {
      key = "Today";
    } else if (date.toDateString() === yesterday.toDateString()) {
      key = "Yesterday";
    } else {
      key = date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    }

    if (!acc[key]) acc[key] = [];
    acc[key].push(n);
    return acc;
  }, {});

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-3xl font-semibold text-slate-800">Notifications</h1>
            <p className="text-slate-500 mt-1">You have {unreadCount} unread notifications</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleMarkAllRead}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors text-sm font-semibold cursor-pointer"
            >
              <CheckCheck className="w-4 h-4" />
              Mark all read
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          {filters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                activeFilter === filter.id
                  ? "bg-primary text-white shadow-glow"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        {loading ? (
          <div className="min-h-[30vh] flex flex-col items-center justify-center">
            <div className="relative w-10 h-10">
              <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
              <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
            <p className="text-slate-500 text-xs mt-4 font-medium animate-pulse">Loading notifications...</p>
          </div>
        ) : Object.keys(groupedByDate).length > 0 ? (
          <div className="space-y-6">
            {Object.entries(groupedByDate).map(([date, items]) => (
              <div key={date}>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-1">{date}</h3>
                <div className="space-y-2">
                  <AnimatePresence>
                    {items.map((notif, i) => {
                      const config = iconMap[notif.type] || iconMap.system;
                      const Icon = config.icon;
                      return (
                        <motion.div
                          key={notif._id || notif.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          transition={{ delay: i * 0.05 }}
                        >
                          <GlassCard
                            hover
                            className={`p-4 transition-all duration-200 cursor-pointer ${
                              !notif.read ? "bg-primary/5 border-primary/10 shadow-sm" : ""
                            }`}
                            onClick={() => handleNotificationClick(notif)}
                          >
                            <div className="flex items-start gap-4">
                              <div className={`w-10 h-10 rounded-xl ${config.bg} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                                <Icon className={`w-5 h-5 ${config.color}`} />
                              </div>
                              <div className="flex-1 min-w-0 pr-6">
                                <h4 className={`text-sm text-slate-800 ${!notif.read ? "font-bold" : "font-semibold"}`}>{notif.title}</h4>
                                <p className="text-sm text-slate-500 mt-0.5 leading-relaxed">{notif.message}</p>
                                <span className="text-xs text-slate-400 mt-2 flex items-center gap-1 font-medium">
                                  <Clock className="w-3 h-3" />
                                  {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              {notif.link && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleNotificationClick(notif);
                                  }}
                                  className="self-center px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-primary hover:text-white transition-all text-xs font-semibold text-slate-600 flex items-center gap-0.5 cursor-pointer"
                                >
                                  View
                                </button>
                              )}
                              {!notif.read && (
                                <div className="self-center flex-shrink-0">
                                  <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                                </div>
                              )}
                            </div>
                          </GlassCard>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400 text-center py-12">No notifications found.</p>
        )}
      </motion.div>
    </DashboardLayout>
  );
}
