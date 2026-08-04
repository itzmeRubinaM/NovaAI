import PropTypes from 'prop-types';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

function getColor(score) {
  if (score >= 80) return '#10B981';
  if (score >= 50) return '#F59E0B';
  return '#EF4444';
}

export default function ProgressRing({ value, size = 120, strokeWidth = 10, label, sublabel, className, colorOverride }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const offset = circumference - (clamped / 100) * circumference;
  const color = colorOverride || getColor(clamped);

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-slate-200 dark:stroke-white/10"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-display font-bold text-slate-900 dark:text-white">{Math.round(clamped)}</span>
        {sublabel && <span className="text-[11px] text-slate-500 dark:text-slate-400 -mt-0.5">{sublabel}</span>}
      </div>
      {label && (
        <span className="absolute -bottom-6 text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
          {label}
        </span>
      )}
    </div>
  );
}

ProgressRing.propTypes = {
  value: PropTypes.number.isRequired,
  size: PropTypes.number,
  strokeWidth: PropTypes.number,
  label: PropTypes.string,
  sublabel: PropTypes.string,
  className: PropTypes.string,
  colorOverride: PropTypes.string,
};
