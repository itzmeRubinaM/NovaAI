import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Sparkles } from 'lucide-react';
import ProtectedRoute, { PublicOnlyRoute } from './components/common/ProtectedRoute';
import DashboardLayout from './layout/DashboardLayout';
import { useTheme } from './hooks/useTheme';

// Auth pages (small, loaded eagerly for a fast first paint)
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import ForgotPassword from './pages/auth/ForgotPassword';
import NotFound from './pages/NotFound';

// Feature pages — code-split so the initial bundle stays lean
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ResumeAnalyzer = lazy(() => import('./pages/ResumeAnalyzer'));
const CoverLetterGenerator = lazy(() => import('./pages/CoverLetterGenerator'));
const InterviewPrep = lazy(() => import('./pages/InterviewPrep'));
const PortfolioReview = lazy(() => import('./pages/PortfolioReview'));
const AIChat = lazy(() => import('./pages/AIChat'));
const Notes = lazy(() => import('./pages/Notes'));
const Tasks = lazy(() => import('./pages/Tasks'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Settings = lazy(() => import('./pages/Settings'));

function RouteFallback() {
  return (
    <div className="flex items-center justify-center py-32">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-2xl gradient-primary flex items-center justify-center animate-pulse-slow">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
      </div>
    </div>
  );
}

function withDashboardLayout(element) {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <Suspense fallback={<RouteFallback />}>{element}</Suspense>
      </DashboardLayout>
    </ProtectedRoute>
  );
}

export default function App() {
  const { isDark } = useTheme();

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: isDark ? '#111827' : '#FFFFFF',
            color: isDark ? '#F1F5F9' : '#0F172A',
            border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(15,23,42,0.06)',
            borderRadius: '14px',
            fontSize: '14px',
            boxShadow: '0 8px 30px -8px rgba(0,0,0,0.25)',
          },
          success: { iconTheme: { primary: '#10B981', secondary: '#FFFFFF' } },
          error: { iconTheme: { primary: '#EF4444', secondary: '#FFFFFF' } },
        }}
      />

      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <PublicOnlyRoute>
              <Signup />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <PublicOnlyRoute>
              <ForgotPassword />
            </PublicOnlyRoute>
          }
        />

        <Route path="/dashboard" element={withDashboardLayout(<Dashboard />)} />
        <Route path="/resume-analyzer" element={withDashboardLayout(<ResumeAnalyzer />)} />
        <Route path="/cover-letter" element={withDashboardLayout(<CoverLetterGenerator />)} />
        <Route path="/interview-prep" element={withDashboardLayout(<InterviewPrep />)} />
        <Route path="/portfolio-review" element={withDashboardLayout(<PortfolioReview />)} />
        <Route path="/ai-chat" element={withDashboardLayout(<AIChat />)} />
        <Route path="/notes" element={withDashboardLayout(<Notes />)} />
        <Route path="/tasks" element={withDashboardLayout(<Tasks />)} />
        <Route path="/analytics" element={withDashboardLayout(<Analytics />)} />
        <Route path="/settings" element={withDashboardLayout(<Settings />)} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
