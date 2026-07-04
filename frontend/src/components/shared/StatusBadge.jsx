import { motion } from "framer-motion";
const statusConfig = {
  pending: { bg: "bg-slate-100", text: "text-slate-600", dot: "bg-slate-400" },
  reported: { bg: "bg-slate-100", text: "text-slate-600", dot: "bg-slate-400" },
  "in-progress": { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-400" },
  resolved: { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-400" },
  "under-review": { bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-400" },
  assigned: { bg: "bg-purple-50", text: "text-purple-700", dot: "bg-purple-400" },
  closed: { bg: "bg-slate-300", text: "text-slate-700", dot: "bg-slate-500" },
  high: { bg: "bg-red-50", text: "text-red-700", dot: "bg-red-400" },
  medium: { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-400" },
  low: { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-400" },
  upcoming: { bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-400" },
  ongoing: { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-400" },
  completed: { bg: "bg-slate-100", text: "text-slate-600", dot: "bg-slate-400" }
};
export default function StatusBadge({ status, size = "md" }) {
  const config = statusConfig[status] || statusConfig.pending;
  const sizeClasses = size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-xs";
  return <motion.span
    initial={{ scale: 0.8, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    className={`inline-flex items-center gap-1.5 rounded-full font-medium ${sizeClasses} ${config.bg} ${config.text}`}
  >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot} ${status === "in-progress" || status === "ongoing" ? "animate-pulse" : ""}`} />
      {status.charAt(0).toUpperCase() + status.slice(1).replace("-", " ")}
    </motion.span>;
}
