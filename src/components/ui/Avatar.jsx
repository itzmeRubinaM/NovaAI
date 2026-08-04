import PropTypes from 'prop-types';
import { cn } from '../../utils/cn';

const SIZE_CLASSES = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-lg',
  xl: 'w-24 h-24 text-3xl',
};

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Avatar({ name, src, size = 'md', className, statusDot = false }) {
  return (
    <div className={cn('relative inline-flex shrink-0', SIZE_CLASSES[size], className)}>
      {src ? (
        <img
          src={src}
          alt={name || 'User avatar'}
          className="w-full h-full rounded-full object-cover border-2 border-white/60 dark:border-white/10"
        />
      ) : (
        <div className="w-full h-full rounded-full gradient-primary flex items-center justify-center font-semibold text-white border-2 border-white/60 dark:border-white/10">
          {getInitials(name)}
        </div>
      )}
      {statusDot && (
        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-success border-2 border-white dark:border-background" />
      )}
    </div>
  );
}

Avatar.propTypes = {
  name: PropTypes.string,
  src: PropTypes.string,
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl']),
  className: PropTypes.string,
  statusDot: PropTypes.bool,
};
