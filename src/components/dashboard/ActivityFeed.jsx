import PropTypes from 'prop-types';
import { motion } from 'framer-motion';
import { FileText, Mail, MessagesSquare, Layers, CheckCircle2, StickyNote } from 'lucide-react';
import Card, { CardHeader } from '../ui/Card';
import EmptyState from '../ui/EmptyState';
import { formatRelativeTime } from '../../utils/formatDate';
import { Activity } from 'lucide-react';

const ICON_MAP = {
  resume: FileText,
  coverLetter: Mail,
  interview: MessagesSquare,
  portfolio: Layers,
  task: CheckCircle2,
  note: StickyNote,
};

export default function ActivityFeed({ items = [] }) {
  return (
    <Card>
      <CardHeader title="Recent Activity" subtitle="Your latest actions across NovaAI" icon={Activity} />
      {items.length === 0 ? (
        <EmptyState icon={Activity} title="No activity yet" description="Start using a feature and your activity will show up here." />
      ) : (
        <ul className="space-y-1">
          {items.map((item, index) => {
            const Icon = ICON_MAP[item.type] || FileText;
            return (
              <motion.li
                key={item.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center gap-3 py-2.5 px-2 rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors"
              >
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">{item.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{formatRelativeTime(item.createdAt)}</p>
                </div>
              </motion.li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

ActivityFeed.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string,
      type: PropTypes.string,
      title: PropTypes.string,
      createdAt: PropTypes.any,
    })
  ),
};
