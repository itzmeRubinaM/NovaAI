import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Compass } from 'lucide-react';
import Button from '../components/ui/Button';
import AnimatedBackground from '../components/common/AnimatedBackground';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <AnimatedBackground variant="minimal" />
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-md"
      >
        <div className="w-20 h-20 rounded-3xl gradient-primary flex items-center justify-center mx-auto mb-6 shadow-glow">
          <Compass className="w-9 h-9 text-white" />
        </div>
        <h1 className="text-7xl font-display font-bold gradient-text mb-3">404</h1>
        <h2 className="text-xl font-display font-semibold text-slate-900 dark:text-white mb-2">Page not found</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-8">
          The page you&apos;re looking for doesn&apos;t exist or may have been moved.
        </p>
        <Link to="/dashboard">
          <Button icon={Home}>Back to Dashboard</Button>
        </Link>
      </motion.div>
    </div>
  );
}
