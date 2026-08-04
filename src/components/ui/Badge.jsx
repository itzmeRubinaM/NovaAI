import PropTypes from 'prop-types';
import { cn } from '../../utils/cn';

const VARIANT_CLASSES = {
  primary: 'bg-primary/10 text-primary-600 dark:text-primary-300 border-primary/20',
  secondary: 'bg-secondary/10 text-secondary-700 dark:text-secondary-300 border-secondary/20',
  success: 'bg-success/10 text-success border-success/20',
  danger: 'bg-danger/10 text-danger border-danger/20',
  warning: 'bg-accent/10 text-accent-700 dark:text-accent-400 border-accent/20',
  neutral: 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10',
};

const SIZE_CLASSES = {
  sm: 'text-[11px] px-2 py-0.5',
  md: 'text-xs px-2.5 py-1',
};

export default function Badge({ children, variant = 'neutral', size = 'md', dot = false, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-medium rounded-full border',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
    >
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full', VARIANT_CLASSES[variant].split(' ')[1])} style={{ backgroundColor: 'currentColor' }} />}
      {children}
    </span>
  );
}

Badge.propTypes = {
  children: PropTypes.node,
  variant: PropTypes.oneOf(['primary', 'secondary', 'success', 'danger', 'warning', 'neutral']),
  size: PropTypes.oneOf(['sm', 'md']),
  dot: PropTypes.bool,
  className: PropTypes.string,
};
