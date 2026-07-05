import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Sidebar from "./Sidebar";
import AIChat from "@/components/shared/AIChat";

export default function DashboardLayout({ children }) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return (
    <div className="min-h-screen bg-civic-bg">
      <Sidebar />
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className={`min-h-screen transition-[margin] duration-400 ease-in-out ${
          isMobile ? "ml-0 pt-16" : "ml-[240px]"
        }`}
      >
        <div className={`max-w-[1400px] ${isMobile ? "p-4" : "p-6"}`}>
          {children}
        </div>
      </motion.main>
      <AIChat />
    </div>
  );
}
