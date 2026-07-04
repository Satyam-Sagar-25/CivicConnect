import { motion } from "framer-motion";
import Sidebar from "./Sidebar";
import AIChat from "@/components/shared/AIChat";
export default function DashboardLayout({ children }) {
  return <div className="min-h-screen bg-civic-bg">
      <Sidebar />
      <motion.main
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 0.4 }}
    className="ml-[240px] min-h-screen"
  >
        <div className="p-6 max-w-[1400px]">
          {children}
        </div>
      </motion.main>
      <AIChat />
    </div>;
}
