import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ListChecks, ArrowRight, Flag } from 'lucide-react';
import Card, { CardHeader } from '../ui/Card';
import EmptyState from '../ui/EmptyState';
import Badge from '../ui/Badge';
import { formatDate, daysUntil } from '../../utils/formatDate';

const PRIORITY_VARIANT = { high: 'danger', medium: 'warning', low: 'secondary' };

export default function UpcomingTasks({ tasks = [] }) {
  const navigate = useNavigate();
  const upcoming = tasks
    .filter((t) => !t.completed && t.dueDate)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);

  return (
    <Card>
      <CardHeader
        title="Upcoming Tasks"
        subtitle="Stay ahead of your deadlines"
        icon={ListChecks}
        action={
          <button
            onClick={() => navigate('/tasks')}
            className="text-xs font-semibold text-primary hover:text-primary-600 flex items-center gap-1 transition-colors"
          >
            View all <ArrowRight className="w-3 h-3" />
          </button>
        }
      />
      {upcoming.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="Nothing due soon"
          description="Add a task with a due date to see it here."
          actionLabel="Add a task"
          onAction={() => navigate('/tasks')}
        />
      ) : (
        <ul className="space-y-2">
          {upcoming.map((task, index) => {
            const days = daysUntil(task.dueDate);
            return (
              <motion.li
                key={task.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Flag className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0" />
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">{task.title}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={PRIORITY_VARIANT[task.priority] || 'neutral'} size="sm">
                    {task.priority}
                  </Badge>
                  <span className={`text-xs font-medium ${days !== null && days < 0 ? 'text-danger' : 'text-slate-400'}`}>
                    {days !== null && days < 0 ? 'Overdue' : formatDate(task.dueDate)}
                  </span>
                </div>
              </motion.li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

UpcomingTasks.propTypes = {
  tasks: PropTypes.array,
};
