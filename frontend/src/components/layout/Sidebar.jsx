import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router";
import {
  LayoutDashboard,
  MapPin,
  PlusCircle,
  MessageSquare,
  Calendar,
  Bell,
  User,
  Settings,
  Hexagon,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Building2,
  Shield,
  Menu,
  X
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import apiService from "@/services/api";

const baseNavItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: PlusCircle, label: "Report Issue", href: "/report" },
  { icon: MapPin, label: "Live Map", href: "/map" },
  { icon: MessageSquare, label: "Discussions", href: "/discussions" },
  { icon: Calendar, label: "Events", href: "/events" },
  { icon: Bell, label: "Notifications", href: "/notifications", badgeKey: "unreadCount" },
  { icon: User, label: "Profile", href: "/profile" }
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Detect mobile breakpoint
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Close mobile sidebar on route change
  useEffect(() => {
    if (isMobile) {
      setMobileOpen(false);
    }
  }, [location.pathname, isMobile]);

  // Prevent body scroll when mobile sidebar is open
  useEffect(() => {
    if (mobileOpen && isMobile) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen, isMobile]);

  // Load unread count from API if authenticated
  useEffect(() => {
    if (!user) return;
    const fetchUnread = async () => {
      try {
        const res = await apiService.notifications.getUnreadCount();
        if (res.success) {
          setUnreadCount(res.data.count);
        }
      } catch (err) {
        console.error("Error fetching unread notifications count:", err);
      }
    };
    fetchUnread();
    // Poll every 30 seconds
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (err) {
      console.error("Error logging out:", err);
    }
  };

  // Build nav items dynamically based on roles
  const navItems = [...baseNavItems];
  
  // Insert Official link if official or admin
  if (user?.role === "official" || user?.role === "admin") {
    navItems.push({ icon: Building2, label: "Official Portal", href: "/official" });
  }

  // Insert Moderator link if moderator or admin
  if (user?.role === "moderator" || user?.role === "admin") {
    navItems.push({ icon: Shield, label: "Moderator Portal", href: "/moderator" });
  }
  
  // Insert Admin link if admin
  if (user?.role === "admin") {
    navItems.push({ icon: Shield, label: "Admin Portal", href: "/admin" });
  }

  const currentUser = user || {
    name: "Guest User",
    email: "guest@email.com",
    avatar: "/images/avatar-default.jpg"
  };

  // On mobile, the sidebar is always "expanded" (not collapsed) when visible
  const isCollapsed = isMobile ? false : collapsed;
  const sidebarWidth = isMobile ? 260 : isCollapsed ? 72 : 240;

  const sidebarContent = (
    <motion.aside
      animate={{ width: sidebarWidth }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={`
        ${isMobile ? "fixed left-0 top-0" : "fixed left-0 top-0"}
        h-screen bg-white border-r border-slate-100 z-50 flex flex-col
      `}
    >
      <div className="h-16 flex items-center px-4 border-b border-slate-50">
        <Link to="/" className="flex items-center gap-2.5 overflow-hidden flex-1">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
            <Hexagon className="w-5 h-5 text-white" />
          </div>
          {!isCollapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="font-display font-semibold text-slate-800 whitespace-nowrap"
            >
              CivicConnect
            </motion.span>
          )}
        </Link>
        {/* Close button on mobile */}
        {isMobile && (
          <button
            onClick={() => setMobileOpen(false)}
            className="ml-auto w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto scrollbar-hide">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href;
          const badge = item.badgeKey === "unreadCount" ? unreadCount : 0;

          return (
            <Link
              key={item.label}
              to={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
              }`}
            >
              <item.icon className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-primary" : "text-slate-400 group-hover:text-slate-600"}`} />
              {!isCollapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm font-medium whitespace-nowrap"
                >
                  {item.label}
                </motion.span>
              )}
              {badge > 0 && !isCollapsed && (
                <span className="ml-auto w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                  {badge}
                </span>
              )}
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute left-0 top-2 w-1 h-6 bg-primary rounded-r-full"
                />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-50">
        <Link
          to="/profile"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-colors ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-8 h-8 rounded-full object-cover ring-2 ring-primary/20 flex-shrink-0"
          />
          {!isCollapsed && (
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-slate-700 truncate">{currentUser.name}</p>
              <p className="text-xs text-slate-400 truncate">{currentUser.email}</p>
            </div>
          )}
        </Link>
        <button
          onClick={handleLogout}
          className={`flex items-center gap-3 px-3 py-2.5 mt-1 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors w-full cursor-pointer ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!isCollapsed && <span className="text-sm font-medium">Logout</span>}
        </button>
      </div>

      {/* Collapse toggle – desktop only */}
      {!isMobile && (
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center hover:bg-slate-50 transition-colors cursor-pointer"
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>
      )}
    </motion.aside>
  );

  return (
    <>
      {/* Mobile hamburger button */}
      {isMobile && !mobileOpen && (
        <button
          onClick={() => setMobileOpen(true)}
          className="fixed top-4 left-4 z-50 w-10 h-10 rounded-xl bg-white shadow-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:text-primary hover:border-primary/30 transition-all duration-200 cursor-pointer"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
      )}

      {/* Desktop sidebar — always visible */}
      {!isMobile && sidebarContent}

      {/* Mobile sidebar — overlay with backdrop */}
      <AnimatePresence>
        {isMobile && mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            />
            {/* Sidebar panel */}
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="fixed left-0 top-0 z-50"
            >
              {sidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
