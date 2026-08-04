import PropTypes from 'prop-types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import EmptyState from '../ui/EmptyState';
import { BarChart3 } from 'lucide-react';

/**
 * Displays weekly interview-prep / study activity by counting saved
 * interview sessions and notes per weekday.
 */
export default function StudyBarChart({ data = [] }) {
  if (!data.length) {
    return <EmptyState icon={BarChart3} title="No activity yet" description="Complete a few sessions to see your weekly rhythm." />;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-slate-200 dark:stroke-white/10" />
        <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} allowDecimals={false} />
        <Tooltip
          cursor={{ fill: 'rgba(124,58,237,0.06)' }}
          contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px -6px rgba(0,0,0,0.2)', fontSize: 13 }}
        />
        <Bar dataKey="sessions" radius={[8, 8, 8, 8]} maxBarSize={36}>
          {data.map((entry, index) => (
            <Cell key={index} fill={index % 2 === 0 ? '#7C3AED' : '#22D3EE'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

StudyBarChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      day: PropTypes.string,
      sessions: PropTypes.number,
    })
  ),
};
