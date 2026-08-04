import { useState, useEffect, useMemo } from 'react';
import { BarChart3, ListChecks, FileText, Clock, TrendingUp } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Card, { CardHeader } from '../components/ui/Card';
import StatCard from '../components/dashboard/StatCard';
import { SkeletonCard } from '../components/ui/Skeleton';
import TaskPieChart from '../components/charts/TaskPieChart';
import StudyBarChart from '../components/charts/StudyBarChart';
import ResumeScoreLineChart from '../components/charts/ResumeScoreLineChart';
import { useAuth } from '../hooks/useAuth';
import { subscribeToTasks } from '../services/taskService';
import { getResumeHistory } from '../services/resumeService';
import { getInterviewHistory } from '../services/interviewService';

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toMillis(value) {
  if (!value) return null;
  if (typeof value.toMillis === 'function') return value.toMillis();
  return new Date(value).getTime();
}

function buildWeeklyActivity(interviewHistory, resumeHistory) {
  const now = new Date();
  const sevenDaysAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const buckets = {};

  WEEKDAY_LABELS.forEach((label) => {
    buckets[label] = 0;
  });

  [...interviewHistory, ...resumeHistory].forEach((item) => {
    const ms = toMillis(item.createdAt);
    if (!ms || ms < sevenDaysAgo) return;
    const label = WEEKDAY_LABELS[new Date(ms).getDay()];
    buckets[label] += 1;
  });

  // Order starting from 6 days ago through today for a natural left-to-right read
  const ordered = [];
  for (let i = 6; i >= 0; i -= 1) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const label = WEEKDAY_LABELS[date.getDay()];
    ordered.push({ day: label, sessions: buckets[label] });
  }
  return ordered;
}

export default function Analytics() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [resumeHistory, setResumeHistory] = useState([]);
  const [interviewHistory, setInterviewHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return undefined;
    const unsubTasks = subscribeToTasks(user.uid, setTasks);

    Promise.all([getResumeHistory(user.uid), getInterviewHistory(user.uid)])
      .then(([resumes, interviews]) => {
        setResumeHistory(resumes);
        setInterviewHistory(interviews);
      })
      .catch((err) => console.error('Failed to load analytics data', err))
      .finally(() => setIsLoading(false));

    return unsubTasks;
  }, [user?.uid]);

  const weeklyActivity = useMemo(() => buildWeeklyActivity(interviewHistory, resumeHistory), [interviewHistory, resumeHistory]);

  const completedTasks = tasks.filter((t) => t.completed).length;
  const overdueTasks = tasks.filter((t) => !t.completed && t.dueDate && new Date(t.dueDate) < new Date()).length;
  const avgScore = resumeHistory.length
    ? Math.round(resumeHistory.reduce((sum, r) => sum + (r.atsScore || 0), 0) / resumeHistory.length)
    : 0;

  return (
    <div>
      <PageHeader title="Analytics" description="Track your progress across tasks, resumes, and interview prep." icon={BarChart3} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={ListChecks} label="Tasks Completed" value={completedTasks} color="success" index={0} />
        <StatCard icon={Clock} label="Overdue Tasks" value={overdueTasks} color="accent" index={1} />
        <StatCard icon={FileText} label="Avg. ATS Score" value={avgScore || '—'} color="primary" index={2} />
        <StatCard icon={TrendingUp} label="Interview Sessions" value={interviewHistory.length} color="secondary" index={3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {isLoading ? (
          <SkeletonCard />
        ) : (
          <Card>
            <CardHeader title="Task Statistics" subtitle="Completed vs. pending vs. overdue" />
            <TaskPieChart tasks={tasks} />
          </Card>
        )}

        {isLoading ? (
          <SkeletonCard />
        ) : (
          <Card>
            <CardHeader title="Study Time" subtitle="Sessions completed in the last 7 days" />
            <StudyBarChart data={weeklyActivity} />
          </Card>
        )}
      </div>

      {isLoading ? (
        <SkeletonCard />
      ) : (
        <Card>
          <CardHeader title="Resume Score History" subtitle="ATS score trend across your analyses" />
          <ResumeScoreLineChart history={resumeHistory} />
        </Card>
      )}
    </div>
  );
}
