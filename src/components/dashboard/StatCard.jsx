import PropTypes from 'prop-types';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import Card from '../ui/Card';
import { cn } from '../../utils/cn';

const COLOR_MAP = {
  primary: 'from-primary/15 to-primary/5 text-primary',
  secondary: 'from-secondary/15 to-secondary/5 text-secondary-600 dark:text-secondary-300',
  accent: 'from-accent/15 to-accent/5 text-accent-600 dark:text-accent-400',
  success: 'from-success/15 to-success/5 text-success',
};

export default function StatCard({ icon: Icon, label, value, trend, color = 'primary', index = 0 }) {
  const isPositive = trend !== undefined && trend >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4, ease: 'easeOut' }}
    >
      <Card hover className="!p-5">
        <div className="flex items-center justify-between mb-4">
          <div className={cn('w-11 h-11 rounded-2xl bg-gradient-to-br flex items-center justify-center', COLOR_MAP[color])}>
            <Icon className="w-5 h-5" />
          </div>
          {trend !== undefined && (
            <span
              className={cn(
                'flex items-center gap-0.5 text-xs font-semibold px-2 py-1 rounded-full',
                isPositive ? 'text-success bg-success/10' : 'text-danger bg-danger/10'
              )}
            >
              {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              {Math.abs(trend)}%
            </span>
          )}
        </div>
        <p className="text-2xl font-display font-bold text-slate-900 dark:text-white leading-none">{value}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">{label}</p>
      </Card>
    </motion.div>
  );
}

StatCard.propTypes = {
  icon: PropTypes.elementType.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  trend: PropTypes.number,
  color: PropTypes.oneOf(['primary', 'secondary', 'accent', 'success']),
  index: PropTypes.number,
};
