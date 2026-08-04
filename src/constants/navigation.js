import {
  LayoutDashboard,
  FileText,
  Mail,
  MessagesSquare,
  Layers,
  Sparkles,
  StickyNote,
  ListChecks,
  BarChart3,
  Settings,
} from 'lucide-react';

export const NAV_ITEMS = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'AI Resume', path: '/resume-analyzer', icon: FileText },
  { label: 'Cover Letter', path: '/cover-letter', icon: Mail },
  { label: 'Interview Prep', path: '/interview-prep', icon: MessagesSquare },
  { label: 'Portfolio Review', path: '/portfolio-review', icon: Layers },
  { label: 'AI Chat', path: '/ai-chat', icon: Sparkles },
  { label: 'Notes', path: '/notes', icon: StickyNote },
  { label: 'Tasks', path: '/tasks', icon: ListChecks },
  { label: 'Analytics', path: '/analytics', icon: BarChart3 },
  { label: 'Settings', path: '/settings', icon: Settings },
];
