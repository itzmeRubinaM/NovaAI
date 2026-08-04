import PropTypes from 'prop-types';
import { cn } from '../../utils/cn';

export default function Skeleton({ className, variant = 'rect' }) {
  const shapeClass = variant === 'circle' ? 'rounded-full' : variant === 'text' ? 'rounded-md h-4' : 'rounded-xl';
  return <div className={cn('skeleton', shapeClass, className)} />;
}

Skeleton.propTypes = {
  className: PropTypes.string,
  variant: PropTypes.oneOf(['rect', 'circle', 'text']),
};

export function SkeletonCard() {
  return (
    <div className="card-base p-6 space-y-4">
      <div className="flex items-center gap-3">
        <Skeleton variant="circle" className="w-10 h-10" />
        <div className="flex-1 space-y-2">
          <Skeleton variant="text" className="w-1/3" />
          <Skeleton variant="text" className="w-1/2 h-3" />
        </div>
      </div>
      <Skeleton className="w-full h-24" />
      <div className="flex gap-2">
        <Skeleton variant="text" className="w-16" />
        <Skeleton variant="text" className="w-16" />
      </div>
    </div>
  );
}

export function SkeletonList({ count = 3 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-3">
          <Skeleton variant="circle" className="w-9 h-9" />
          <div className="flex-1 space-y-1.5">
            <Skeleton variant="text" className="w-2/3" />
            <Skeleton variant="text" className="w-1/3 h-3" />
          </div>
        </div>
      ))}
    </div>
  );
}

SkeletonList.propTypes = {
  count: PropTypes.number,
};
