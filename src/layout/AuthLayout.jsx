import PropTypes from 'prop-types';
import { motion } from 'framer-motion';
import { Sparkles, Zap, Target, TrendingUp } from 'lucide-react';
import AnimatedBackground from '../components/common/AnimatedBackground';

const HIGHLIGHTS = [
  { icon: Zap, text: 'AI resume analysis with real ATS scoring' },
  { icon: Target, text: 'Tailored cover letters in seconds' },
  { icon: TrendingUp, text: 'Interview prep built around your role' },
];

export default function AuthLayout({ children, heading, subheading }) {
  return (
    <div className="min-h-screen flex">
      <AnimatedBackground />

      <div className="hidden lg:flex flex-col justify-between w-[45%] p-12 relative">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl gradient-primary flex items-center justify-center shadow-glow">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <span className="font-display font-bold text-xl text-slate-900 dark:text-white">NovaAI</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-md">
          <h2 className="text-4xl font-display font-bold gradient-text leading-tight mb-4">
            Your AI Productivity &amp; Career Hub
          </h2>
          <p className="text-slate-600 dark:text-slate-300 mb-8">
            Resume analysis, cover letters, interview prep, and portfolio reviews — all powered by AI, in one focused workspace.
          </p>
          <div className="space-y-4">
            {HIGHLIGHTS.map((item, index) => (
              <motion.div
                key={item.text}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.1, duration: 0.5 }}
                className="flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-xl glass flex items-center justify-center shrink-0">
                  <item.icon className="w-4 h-4 text-primary" />
                </div>
                <span className="text-sm text-slate-700 dark:text-slate-200">{item.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <p className="text-xs text-slate-400 dark:text-slate-500">© {new Date().getFullYear()} NovaAI. All rights reserved.</p>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl text-slate-900 dark:text-white">NovaAI</span>
          </div>

          <div className="glass-strong rounded-3xl shadow-card p-8">
            <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white mb-1.5">{heading}</h1>
            {subheading && <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">{subheading}</p>}
            {children}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

AuthLayout.propTypes = {
  children: PropTypes.node.isRequired,
  heading: PropTypes.string.isRequired,
  subheading: PropTypes.string,
};
