import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Search, User, Settings, LogOut } from 'lucide-react';
import ThemeToggle from '../components/ui/ThemeToggle';
import Dropdown from '../components/ui/Dropdown';
import Avatar from '../components/ui/Avatar';
import { useAuth } from '../hooks/useAuth';
import { logout } from '../firebase/auth';
import toast from 'react-hot-toast';

export default function Topbar() {
  const { profile, user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const notifications = [
  {
    title: "Welcome to NovaAI",
    message: "Your workspace is ready.",
  },
  {
    title: "Resume Analyzer",
    message: "Upload your resume for AI feedback.",
  },
  {
    title: "Daily Reminder",
    message: "Don't forget today's tasks.",
  },
];
  const notificationRef = useRef(null);

  useEffect(() => {
  function handleClickOutside(event) {
    if (
      notificationRef.current &&
      !notificationRef.current.contains(event.target)
    ) {
      setShowNotifications(false);
    }
  }

  document.addEventListener("mousedown", handleClickOutside);

  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, []);

  async function handleLogout() {
    try {
      await logout();
      toast.success('Signed out successfully');
      navigate('/login');
    } catch (err) {
      toast.error(err.message || 'Failed to sign out');
    }
  }

  const displayName = profile?.name || user?.displayName || 'NovaAI User';
  const searchRoutes = {
  dashboard: '/dashboard',
  home: '/dashboard',

  resume: '/resume-analyzer',
  cv: '/resume-analyzer',

  cover: '/cover-letter',
  letter: '/cover-letter',

  interview: '/interview-prep',

  portfolio: '/portfolio-review',

  chat: '/ai-chat',
  ai: '/ai-chat',

  notes: '/notes',

  tasks: '/tasks',
  task: '/tasks',

  analytics: '/analytics',

  settings: '/settings',
  profile: '/settings',
};

  return (
    <header className="hidden lg:flex items-center justify-between h-20 px-8 border-b border-slate-200 dark:border-white/[0.06] bg-white/50 dark:bg-black/10 backdrop-blur-xl sticky top-0 z-20">
      <div className="relative w-80">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
  type="search"
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  onKeyDown={(e) => {
    if (e.key !== 'Enter') return;

    const value = search.toLowerCase().trim();

    if (searchRoutes[value]) {
      navigate(searchRoutes[value]);
      setSearch('');
    } else {
      toast.error('No page found');
    }
  }}
  placeholder="Search pages..."
  aria-label="Search"
  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-white/[0.03] pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
/>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />

        <div className="relative" ref={notificationRef}>
  <button
    aria-label="Notifications"
    onClick={() => setShowNotifications(!showNotifications)}
    className="relative p-2.5 rounded-xl text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
  >
    <Bell className="w-5 h-5" />
    {notifications.length > 0 && (
  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-danger" />
)}
  </button>

  {showNotifications && (
    <div className="absolute right-0 mt-3 w-80 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl z-50">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700">
        <h3 className="font-semibold text-slate-900 dark:text-white">
          Notifications
        </h3>
      </div>

      <div className="max-h-96 overflow-y-auto">
        <div className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800">
          <p className="font-medium text-sm text-slate-900 dark:text-white">
            Welcome to NovaAI 🎉
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Your workspace is ready.
          </p>
        </div>

        <div className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800">
          <p className="font-medium text-sm text-slate-900 dark:text-white">
            Resume Analyzer
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Upload your resume for AI feedback.
          </p>
        </div>

        <div className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800">
          <p className="font-medium text-sm text-slate-900 dark:text-white">
            Daily Reminder
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Don't forget today's tasks.
          </p>
        </div>
      </div>
    </div>
  )}
</div>

        <Dropdown
          align="right"
          trigger={
            <button className="flex items-center gap-2.5 pl-1 pr-1 py-1 rounded-full hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors">
              <Avatar name={displayName} src={profile?.photoURL || user?.photoURL} size="sm" />
            </button>
          }
          items={[
            { label: 'Profile & Settings', icon: User, onClick: () => navigate('/settings') },
            { label: 'Preferences', icon: Settings, onClick: () => navigate('/settings') },
            { divider: true },
            { label: 'Sign out', icon: LogOut, onClick: handleLogout, danger: true },
          ]}
        />
      </div>
    </header>
  );
}
