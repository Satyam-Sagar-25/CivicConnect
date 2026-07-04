import { motion } from "framer-motion";
import { MapPin, MessageSquare, Heart, Clock } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { formatTimeAgo } from "@/lib/utils";

export default function IssueCard({ issue, index = 0, onClick, compact = false }) {
  if (!issue) return null;

  if (compact) {
    return <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      onClick={onClick}
      className="flex items-center gap-3 p-3 rounded-xl bg-white/50 hover:bg-white/80 transition-colors cursor-pointer group"
    >
        <img src={issue.image || "/images/hero-city.jpg"} alt={issue.title} className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-medium text-slate-800 truncate">{issue.title}</h4>
            <StatusBadge status={issue.status} size="sm" />
          </div>
          <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
            <MapPin className="w-3 h-3" />
            <span className="truncate">{issue.location}</span>
          </div>
        </div>
      </motion.div>;
  }

  const severityVal = issue.severity || "medium";
  const supporterCount = issue.votes || (Array.isArray(issue.supporters) ? issue.supporters.length : (issue.supporters || 0));
  const commentCount = (issue.comments && issue.comments.length) || 0;

  return <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
    whileHover={{ y: -4 }}
    onClick={onClick}
    className="bg-white/70 backdrop-blur-xl rounded-2xl border border-white/40 shadow-card hover:shadow-card-hover transition-all duration-300 overflow-hidden cursor-pointer group"
  >
      <div className="relative h-40 overflow-hidden">
        <img src={issue.image || "/images/hero-city.jpg"} alt={issue.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute top-3 right-3">
          <StatusBadge status={issue.status} />
        </div>
        <div className="absolute bottom-3 left-3">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${severityVal === "high" ? "bg-red-500/80 text-white" : severityVal === "medium" ? "bg-amber-500/80 text-white" : "bg-emerald-500/80 text-white"}`}>
            {severityVal.charAt(0).toUpperCase() + severityVal.slice(1)}
          </span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-display font-semibold text-slate-800 mb-1 group-hover:text-primary transition-colors">{issue.title}</h3>
        <p className="text-sm text-slate-500 line-clamp-2 mb-3">{issue.description}</p>
        <div className="flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {issue.location}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {issue.reportedAt || formatTimeAgo(issue.createdAt)}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-100">
          <span className="flex items-center gap-1 text-xs text-slate-500">
            <Heart className="w-3.5 h-3.5" />
            {supporterCount}
          </span>
          <span className="flex items-center gap-1 text-xs text-slate-500">
            <MessageSquare className="w-3.5 h-3.5" />
            {commentCount}
          </span>
          <div className="ml-auto flex items-center gap-2">
            <img src={issue.reportedBy?.avatar || "/images/avatar-default.jpg"} alt={issue.reportedBy?.name || "User"} className="w-5 h-5 rounded-full object-cover" />
            <span className="text-xs text-slate-500">{issue.reportedBy?.name || "Anonymous"}</span>
          </div>
        </div>
      </div>
    </motion.div>;
}

