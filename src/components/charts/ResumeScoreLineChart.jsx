import PropTypes from 'prop-types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import EmptyState from '../ui/EmptyState';
import { TrendingUp } from 'lucide-react';

export default function ResumeScoreLineChart({ history = [] }) {
  if (!history.length) {
    return (
      <EmptyState
        icon={TrendingUp}
        title="No resume history yet"
        description="Run a resume analysis to start tracking your ATS score over time."
      />
    );
  }

  const data = [...history]
    .reverse()
    .map((entry, index) => ({
      label: `#${index + 1}`,
      score: entry.atsScore,
    }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-slate-200 dark:stroke-white/10" />
        <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px -6px rgba(0,0,0,0.2)', fontSize: 13 }}
        />
        <Line
          type="monotone"
          dataKey="score"
          stroke="#7C3AED"
          strokeWidth={3}
          dot={{ r: 4, fill: '#7C3AED' }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

ResumeScoreLineChart.propTypes = {
  history: PropTypes.array,
};
