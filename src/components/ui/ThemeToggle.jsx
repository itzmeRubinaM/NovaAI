import PropTypes from 'prop-types';
import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { cn } from '../../utils/cn';

export default function ThemeToggle({ className }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'relative w-14 h-8 rounded-full flex items-center px-1 transition-colors duration-300 btn-focus-ring',
        isDark ? 'bg-white/10' : 'bg-slate-200',
        className
      )}
    >
      <motion.div
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="w-6 h-6 rounded-full bg-white shadow-md flex items-center justify-center"
        style={{ marginLeft: isDark ? 'calc(100% - 1.5rem)' : '0' }}
      >
        {isDark ? <Moon className="w-3.5 h-3.5 text-primary" /> : <Sun className="w-3.5 h-3.5 text-accent" />}
      </motion.div>
    </button>
  );
}

ThemeToggle.propTypes = {
  className: PropTypes.string,
};
