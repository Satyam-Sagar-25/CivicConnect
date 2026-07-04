import { Routes, Route, useLocation } from "react-router";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import ReportIssue from "@/pages/ReportIssue";
import LiveMap from "@/pages/LiveMap";
import IssueDetails from "@/pages/IssueDetails";
import Discussions from "@/pages/Discussions";
import Events from "@/pages/Events";
import Profile from "@/pages/Profile";
import Notifications from "@/pages/Notifications";
import OfficialDashboard from "@/pages/OfficialDashboard";
import AdminDashboard from "@/pages/AdminDashboard";
import ModeratorDashboard from "@/pages/ModeratorDashboard";
import Leaderboard from "@/pages/Leaderboard";
import CustomCursor from "@/components/shared/CustomCursor";
import AIChat from "@/components/shared/AIChat";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/shared/ProtectedRoute";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
function PageWrapper({ children }) {
  return <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.3 }}
  >
      {children}
    </motion.div>;
}
export default function App() {
  const location = useLocation();
  const isHome = location.pathname === "/";
  const isLogin = location.pathname === "/login";
  return (
    <AuthProvider>
      <ScrollToTop />
      <CustomCursor />
      {!isHome && !isLogin && <AIChat />}
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<PageWrapper><Home /></PageWrapper>} />
          <Route path="/login" element={<PageWrapper><Login /></PageWrapper>} />
          <Route path="/dashboard" element={<PageWrapper><ProtectedRoute><Dashboard /></ProtectedRoute></PageWrapper>} />
          <Route path="/report" element={<PageWrapper><ProtectedRoute><ReportIssue /></ProtectedRoute></PageWrapper>} />
          <Route path="/map" element={<PageWrapper><LiveMap /></PageWrapper>} />
          <Route path="/issues/:id" element={<PageWrapper><IssueDetails /></PageWrapper>} />
          <Route path="/discussions" element={<PageWrapper><Discussions /></PageWrapper>} />
          <Route path="/events" element={<PageWrapper><Events /></PageWrapper>} />
          <Route path="/profile" element={<PageWrapper><ProtectedRoute><Profile /></ProtectedRoute></PageWrapper>} />
          <Route path="/notifications" element={<PageWrapper><ProtectedRoute><Notifications /></ProtectedRoute></PageWrapper>} />
          <Route path="/official" element={<PageWrapper><ProtectedRoute allowedRoles={["official", "admin"]}><OfficialDashboard /></ProtectedRoute></PageWrapper>} />
          <Route path="/admin" element={<PageWrapper><ProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></ProtectedRoute></PageWrapper>} />
          <Route path="/moderator" element={<PageWrapper><ProtectedRoute allowedRoles={["moderator", "admin"]}><ModeratorDashboard /></ProtectedRoute></PageWrapper>} />
          <Route path="/leaderboard" element={<PageWrapper><ProtectedRoute><Leaderboard /></ProtectedRoute></PageWrapper>} />
        </Routes>
      </AnimatePresence>
    </AuthProvider>
  );
}
