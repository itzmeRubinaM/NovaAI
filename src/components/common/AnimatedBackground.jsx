import PropTypes from 'prop-types';

/**
 * Decorative animated gradient blobs + subtle grid, used behind auth screens
 * and page hero sections. Purely presentational — aria-hidden.
 */
export default function AnimatedBackground({ variant = 'default' }) {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
      <div className="absolute inset-0 bg-background-light dark:bg-background transition-colors duration-300" />
      <div className="absolute inset-0 bg-grid-pattern opacity-40 dark:opacity-20" />

      <div className="absolute -top-32 -left-32 w-[28rem] h-[28rem] rounded-full bg-primary/20 dark:bg-primary/25 blur-[100px] animate-float" />
      <div className="absolute top-1/3 -right-32 w-[24rem] h-[24rem] rounded-full bg-secondary/20 dark:bg-secondary/20 blur-[100px] animate-float-delay" />
      {variant === 'default' && (
        <div className="absolute bottom-0 left-1/3 w-[22rem] h-[22rem] rounded-full bg-accent/10 dark:bg-accent/10 blur-[100px] animate-float-slow" />
      )}

      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background-light dark:to-background" />
    </div>
  );
}

AnimatedBackground.propTypes = {
  variant: PropTypes.oneOf(['default', 'minimal']),
};
