import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "react-router";
import { Menu, X, Hexagon, ChevronRight, User } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Features", href: "/#features" },
  { name: "Community", href: "/discussions" },
  { name: "Transparency", href: "/dashboard" }
];

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isHome = location.pathname === "/";

  return <>
      <motion.nav
    initial={{ y: -100 }}
    animate={{ y: 0 }}
    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    className={`fixed top-0 left-0 right-0 z-50 h-16 transition-all duration-500 ${isScrolled || !isHome ? "bg-white/70 backdrop-blur-xl border-b border-white/40 shadow-sm" : "bg-transparent"}`}
  >
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isScrolled || !isHome ? "bg-primary" : "bg-white/20"}`}>
              <Hexagon className="w-5 h-5 text-white" />
            </div>
            <span className={`font-display font-semibold text-lg ${isScrolled || !isHome ? "text-slate-800" : "text-white"}`}>
              CivicConnect
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => <Link
    key={link.name}
    to={link.href}
    className={`text-sm font-medium tracking-wide uppercase transition-colors hover:text-primary ${isScrolled || !isHome ? "text-slate-600" : "text-white/80"}`}
  >
                {link.name}
              </Link>)}
          </div>

          <div className="hidden md:flex items-center gap-4">
            <Link
    to="/report"
    className="px-5 py-2 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary-dark hover:shadow-glow transition-all duration-300"
  >
              Report Issue
            </Link>
            {isAuthenticated && user ? (
              <Link to="/profile" className="w-9 h-9 rounded-full overflow-hidden border-2 border-primary/20 hover:border-primary transition-colors flex items-center justify-center bg-slate-100">
                <img src={user.avatar || "/images/avatar-default.jpg"} alt="Profile" className="w-full h-full object-cover" />
              </Link>
            ) : (
              <Link to="/login" className="w-9 h-9 rounded-full border-2 border-primary/20 hover:border-primary transition-colors flex items-center justify-center bg-slate-100/50 hover:bg-slate-100 text-slate-500">
                <User className="w-5 h-5" />
              </Link>
            )}
          </div>

          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden">
            {mobileOpen ? <X className={`w-6 h-6 ${isScrolled || !isHome ? "text-slate-800" : "text-white"}`} /> : <Menu className={`w-6 h-6 ${isScrolled || !isHome ? "text-slate-800" : "text-white"}`} />}
          </button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {mobileOpen && <motion.div
    initial={{ opacity: 0, y: -20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    className="fixed inset-0 z-40 bg-white/95 backdrop-blur-xl pt-20 px-6 md:hidden"
  >
            <div className="space-y-4">
              {navLinks.map((link) => <Link
    key={link.name}
    to={link.href}
    onClick={() => setMobileOpen(false)}
    className="flex items-center justify-between py-3 border-b border-slate-100 text-slate-700 font-medium"
  >
                  {link.name}
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                </Link>)}
              <Link
    to="/report"
    onClick={() => setMobileOpen(false)}
    className="block w-full text-center py-3 rounded-full bg-primary text-white font-medium mt-6"
  >
                Report Issue
              </Link>
            </div>
          </motion.div>}
      </AnimatePresence>
    </>;
}
