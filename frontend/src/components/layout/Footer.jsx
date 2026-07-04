import { Link } from "react-router";
import { Hexagon, Github, Twitter, Linkedin, Mail } from "lucide-react";
export default function Footer() {
  return <footer className="bg-civic-dark text-white">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Hexagon className="w-5 h-5 text-white" />
              </div>
              <span className="font-display font-semibold text-lg">CivicConnect</span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm mb-6">
              Empowering citizens to create better communities through technology. Report issues, track progress, and collaborate with your local government.
            </p>
            <div className="flex items-center gap-3">
              {[Github, Twitter, Linkedin, Mail].map((Icon, i) => <a key={i} href="#" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors">
                  <Icon className="w-4 h-4" />
                </a>)}
            </div>
          </div>

          <div>
            <h4 className="font-display font-semibold mb-4 text-sm uppercase tracking-wider text-slate-300">Platform</h4>
            <ul className="space-y-3">
              {["Report Issue", "Live Map", "Community", "Leaderboard"].map((item) => <li key={item}>
                  <Link to="#" className="text-sm text-slate-400 hover:text-white transition-colors">{item}</Link>
                </li>)}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold mb-4 text-sm uppercase tracking-wider text-slate-300">Resources</h4>
            <ul className="space-y-3">
              {["Help Center", "API Docs", "Blog", "Status"].map((item) => <li key={item}>
                  <Link to="#" className="text-sm text-slate-400 hover:text-white transition-colors">{item}</Link>
                </li>)}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold mb-4 text-sm uppercase tracking-wider text-slate-300">Company</h4>
            <ul className="space-y-3">
              {["About", "Careers", "Privacy", "Terms"].map((item) => <li key={item}>
                  <Link to="#" className="text-sm text-slate-400 hover:text-white transition-colors">{item}</Link>
                </li>)}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-500"> 2024 CivicConnect. All rights reserved.</p>
          <div className="flex items-center gap-6 text-sm text-slate-500">
            <Link to="#" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="#" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link to="#" className="hover:text-white transition-colors">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>;
}
