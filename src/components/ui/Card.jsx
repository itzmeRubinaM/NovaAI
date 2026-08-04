import { forwardRef } from 'react';
import PropTypes from 'prop-types';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

const Card = forwardRef(({ children, className, hover = false, glow = false, as: Component = 'div', ...rest }, ref) => {
  const MotionComponent = motion[Component] || motion.div;

  return (
    <MotionComponent
      ref={ref}
      whileHover={hover ? { y: -4, transition: { type: 'spring', stiffness: 300, damping: 20 } } : undefined}
      className={cn(
        'card-base p-6',
        hover && 'hover:shadow-glow dark:hover:shadow-glow cursor-pointer',
        glow && 'shadow-glow',
        className
      )}
      {...rest}
    >
      {children}
    </MotionComponent>
  );
});

Card.displayName = 'Card';

Card.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
  hover: PropTypes.bool,
  glow: PropTypes.bool,
  as: PropTypes.string,
};

export function CardHeader({ title, subtitle, icon: Icon, action, className }) {
  return (
    <div className={cn('flex items-start justify-between mb-4', className)}>
      <div className="flex items-center gap-3">
        {Icon && (
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
            <Icon className="w-5 h-5 text-white" />
          </div>
        )}
        <div>
          <h3 className="font-display font-semibold text-slate-900 dark:text-white leading-tight">{title}</h3>
          {subtitle && <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

CardHeader.propTypes = {
  title: PropTypes.node.isRequired,
  subtitle: PropTypes.node,
  icon: PropTypes.elementType,
  action: PropTypes.node,
  className: PropTypes.string,
};

export default Card;
