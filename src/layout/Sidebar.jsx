import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, LogOut } from 'lucide-react';
import { NAV_ITEMS } from '../constants/navigation';
import { useAuth } from '../hooks/useAuth';
import { logout } from '../firebase/auth';
import { cn } from '../utils/cn';
import toast from 'react-hot-toast';

export default function Sidebar() {
  const { profile, user } = useAuth();

  async function handleLogout() {
    try {
      await logout();
      toast.success('Signed out successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to sign out');
    }
  }

  return (
    <aside className="hidden lg:flex flex-col w-72 shrink-0 h-screen sticky top-0 border-r border-slate-200 dark:border-white/[0.06] bg-white/60 dark:bg-black/20 backdrop-blur-xl">
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-primary/30">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="font-display font-bold text-lg text-slate-900 dark:text-white leading-none">NovaAI</h1>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Career &amp; Productivity Hub</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors group',
                isActive
                  ? 'text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.05]'
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active-pill"
                    className="absolute inset-0 gradient-primary rounded-xl -z-10 shadow-lg shadow-primary/25"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <item.icon className="w-[18px] h-[18px] shrink-0" />
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-white/[0.06]">
        <div className="flex items-center gap-3 p-2.5 rounded-xl">
          <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-semibold shrink-0">
            {(profile?.name || user?.displayName || user?.email || '?').slice(0, 1).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
              {profile?.name || user?.displayName || 'NovaAI User'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            aria-label="Sign out"
            className="p-2 rounded-lg text-slate-400 hover:text-danger hover:bg-danger/10 transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
