import { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate, useLocation } from "react-router";
import { Hexagon, Eye, EyeOff, ArrowRight, Mail, Lock, User } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

// Helper to determine the correct dashboard path based on user role
function getRoleDashboard(role) {
  switch (role) {
    case "admin":
      return "/admin";
    case "official":
      return "/official";
    case "moderator":
      return "/moderator";
    default:
      return "/dashboard";
  }
}

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("citizen");
  const [department, setDepartment] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const { login, register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect back to original route or role-based dashboard on login
  const from = location.state?.from?.pathname;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (authLoading) return;
    if (!email || !password || (isRegister && !name)) {
      setError("Please fill in all fields.");
      return;
    }

    if (isRegister && role === "official" && !department) {
      setError("Please select a department.");
      return;
    }

    setError("");
    setAuthLoading(true);

    try {
      let result;
      if (isRegister) {
        result = await register(email, password, name, role, role === "official" ? department : null);
      } else {
        result = await login(email, password);
      }

      // Determine redirect path based on role
      const userData = result?.data || result?.user;
      const userRole = userData?.role || role;
      const redirectPath = from || getRoleDashboard(userRole);

      navigate(redirectPath, { replace: true });
    } catch (err) {
      console.error(err);
      const backendMessage = err.response?.data?.message;
      setError(backendMessage || err.message || "Authentication failed. Please check your credentials.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (authLoading) return; // Prevent duplicate authentication requests
    setError("");
    setAuthLoading(true);

    // Set a window focus listener to detect if the popup dialog was closed or cancelled
    const handleWindowFocus = () => {
      // Small timeout to allow Firebase auth handler to run first if successful
      setTimeout(() => {
        setAuthLoading(false);
        window.removeEventListener("focus", handleWindowFocus);
      }, 1500);
    };
    window.addEventListener("focus", handleWindowFocus);

    try {
      const result = await loginWithGoogle(role, role === "official" ? department : null);
      window.removeEventListener("focus", handleWindowFocus);

      const userData = result?.data || result?.user;
      const userRole = userData?.role || role;
      const redirectPath = from || getRoleDashboard(userRole);

      navigate(redirectPath, { replace: true });
    } catch (err) {
      window.removeEventListener("focus", handleWindowFocus);
      console.error("Google auth error:", err);
      if (err.code === "auth/popup-closed-by-user" || err.code === "auth/cancelled-popup-request") {
        setError("Sign-in cancelled. Please try again.");
      } else {
        const backendMessage = err.response?.data?.message;
        setError(backendMessage || err.message || "Google sign-in failed.");
      }
    } finally {
      window.removeEventListener("focus", handleWindowFocus);
      setAuthLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-civic-bg flex">
      {/* Sidebar Info Section */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/90 to-primary-dark/90 z-10" />
        <img src="/images/hero-city.jpg" alt="City" className="absolute inset-0 w-full h-full object-cover" />
        <div className="relative z-20 flex flex-col justify-between p-12 text-white">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
              <Hexagon className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-semibold text-lg">CivicConnect</span>
          </Link>
          <div>
            <h2 className="font-display text-4xl font-semibold mb-4">Transform Your City</h2>
            <p className="text-white/70 text-lg leading-relaxed max-w-md">
              Join thousands of citizens using AI-powered tools to report issues, track resolutions, and build better communities.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex -space-x-3">
              {["/images/avatar-rahul.jpg", "/images/avatar-anjali.jpg", "/images/avatar-vikram.jpg", "/images/avatar-neha.jpg"].map((src, i) => (
                <img key={i} src={src} alt="" className="w-10 h-10 rounded-full border-2 border-white/30 object-cover" />
              ))}
            </div>
            <p className="text-sm text-white/70">16,000+ citizens joined</p>
          </div>
        </div>
      </div>

      {/* Auth Form Section */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <h1 className="font-display text-3xl font-semibold text-slate-800 mb-2">
              {isRegister ? "Get started" : "Welcome back"}
            </h1>
            <p className="text-slate-500">
              {isRegister ? "Create your citizen account today" : "Sign in to your CivicConnect account"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm font-medium">
                {error}
              </div>
            )}

            {isRegister && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Satyam Sagar"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Select Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-slate-700 font-medium"
                  >
                    <option value="citizen">Citizen</option>
                    <option value="official">Municipal Official</option>
                    <option value="moderator">Community Moderator</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>

                {role === "official" && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Select Department</label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-slate-700 font-medium"
                    >
                      <option value="">Choose a Department...</option>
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
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all hide-password-toggle"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {!isRegister && (
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary" />
                  <span className="text-slate-600">Remember me</span>
                </label>
                <Link to="#" className="text-primary hover:underline">Forgot password?</Link>
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-primary text-white font-medium hover:bg-primary-dark hover:shadow-glow disabled:bg-primary/50 disabled:shadow-none transition-all cursor-pointer"
            >
              {authLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  {isRegister ? "Get Started" : "Sign In"}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-civic-bg text-slate-500">or continue with</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={authLoading}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Google
            </button>

            <p className="text-center text-sm text-slate-500 mt-6">
              {isRegister ? "Already have an account? " : "Don't have an account? "}
              <button
                type="button"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setError("");
                }}
                className="text-primary font-medium hover:underline focus:outline-none cursor-pointer"
              >
                {isRegister ? "Sign In" : "Get started"}
              </button>
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
