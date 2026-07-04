import { motion } from "framer-motion";
export default function GlassCard({ children, className = "", hover = true, dark = false, onClick, delay = 0 }) {
  return <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
    whileHover={hover ? { y: -4, boxShadow: "0 20px 40px -12px rgba(0,0,0,0.15)" } : {}}
    onClick={onClick}
    className={`
        rounded-2xl border transition-colors duration-300
        ${dark ? "bg-slate-900/75 border-white/10 backdrop-blur-xl" : "bg-white/70 border-white/40 backdrop-blur-2xl"}
        ${hover ? "shadow-card hover:shadow-card-hover" : "shadow-card"}
        ${onClick ? "cursor-pointer" : ""}
        ${className}
      `}
  >
      {children}
    </motion.div>;
}
