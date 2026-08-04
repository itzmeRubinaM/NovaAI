import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Mail, MessagesSquare, Layers } from 'lucide-react';
import { staggerContainer, staggerItem } from '../../styles/animations';

const ACTIONS = [
  { label: 'Analyze Resume', path: '/resume-analyzer', icon: FileText, color: 'from-primary to-primary-600' },
  { label: 'Write Cover Letter', path: '/cover-letter', icon: Mail, color: 'from-secondary to-secondary-600' },
  { label: 'Practice Interview', path: '/interview-prep', icon: MessagesSquare, color: 'from-accent to-accent-600' },
  { label: 'Review Portfolio', path: '/portfolio-review', icon: Layers, color: 'from-success to-emerald-600' },
];

export default function QuickActions() {
  const navigate = useNavigate();

  return (
    <motion.div
      variants={staggerContainer(0.06)}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-2 sm:grid-cols-4 gap-4"
    >
      {ACTIONS.map((action) => (
        <motion.button
          key={action.path}
          variants={staggerItem}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate(action.path)}
          className="card-base p-5 flex flex-col items-start gap-3 text-left hover:shadow-glow transition-shadow"
        >
          <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${action.color} flex items-center justify-center shadow-lg`}>
            <action.icon className="w-5 h-5 text-white" />
          </div>
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{action.label}</span>
        </motion.button>
      ))}
    </motion.div>
  );
}
