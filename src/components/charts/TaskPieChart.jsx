import PropTypes from 'prop-types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import EmptyState from '../ui/EmptyState';
import { PieChart as PieChartIcon } from 'lucide-react';

const COLORS = { completed: '#10B981', pending: '#7C3AED', overdue: '#EF4444' };

export default function TaskPieChart({ tasks = [] }) {
  const completed = tasks.filter((t) => t.completed).length;
  const overdue = tasks.filter((t) => !t.completed && t.dueDate && new Date(t.dueDate) < new Date()).length;
  const pending = tasks.length - completed - overdue;

  const data = [
    { name: 'Completed', value: completed, color: COLORS.completed },
    { name: 'Pending', value: pending, color: COLORS.pending },
    { name: 'Overdue', value: overdue, color: COLORS.overdue },
  ].filter((d) => d.value > 0);

  if (data.length === 0) {
    return <EmptyState icon={PieChartIcon} title="No task data yet" description="Add some tasks to see your breakdown." />;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={62} outerRadius={90} paddingAngle={3} cornerRadius={6}>
          {data.map((entry) => (
            <Cell key={entry.name} fill={entry.color} stroke="none" />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px -6px rgba(0,0,0,0.2)', fontSize: 13 }}
        />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

TaskPieChart.propTypes = {
  tasks: PropTypes.array,
};
