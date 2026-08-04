import { useEffect, useState, useMemo } from 'react';
import { FileText, ListChecks, StickyNote, MessagesSquare } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/dashboard/StatCard';
import QuickActions from '../components/dashboard/QuickActions';
import ActivityFeed from '../components/dashboard/ActivityFeed';
import AISuggestionCard from '../components/dashboard/AISuggestionCard';
import MotivationalQuote from '../components/dashboard/MotivationalQuote';
import UpcomingTasks from '../components/dashboard/UpcomingTasks';
import Card, { CardHeader } from '../components/ui/Card';
import { SkeletonCard } from '../components/ui/Skeleton';
import TaskPieChart from '../components/charts/TaskPieChart';
import { useAuth } from '../hooks/useAuth';
import { subscribeToTasks } from '../services/taskService';
import { subscribeToNotes } from '../services/noteService';
import { getResumeHistory } from '../services/resumeService';
import { getInterviewHistory } from '../services/interviewService';

function getGreeting() {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) {
    return "Good Morning";
  }

  if (hour >= 12 && hour < 17) {
    return "Good Afternoon";
  }

  if (hour >= 17 && hour < 21) {
    return "Good Evening";
  }

  return "Good Night";

}

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [resumeHistory, setResumeHistory] = useState([]);
  const [interviewHistory, setInterviewHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return undefined;

    const unsubTasks = subscribeToTasks(user.uid, setTasks);
    const unsubNotes = subscribeToNotes(user.uid, setNotes);

    Promise.all([getResumeHistory(user.uid), getInterviewHistory(user.uid)])
      .then(([resumes, interviews]) => {
        setResumeHistory(resumes);
        setInterviewHistory(interviews);
      })
      .catch((err) => console.error('Failed to load dashboard history', err))
      .finally(() => setIsLoading(false));

    return () => {
      unsubTasks();
      unsubNotes();
    };
  }, [user?.uid]);

  const completedTasks = tasks.filter((t) => t.completed).length;
  const latestScore = resumeHistory[0]?.atsScore;

  const activityItems = useMemo(() => {
    const items = [
      ...resumeHistory.map((r) => ({ id: r.id, type: 'resume', title: `Analyzed ${r.fileName}`, createdAt: r.createdAt })),
      ...interviewHistory.map((i) => ({
        id: i.id,
        type: 'interview',
        title: `${i.questionCount} interview questions for ${i.role}`,
        createdAt: i.createdAt,
      })),
      ...notes.slice(0, 5).map((n) => ({ id: n.id, type: 'note', title: `Note: ${n.title}`, createdAt: n.createdAt })),
      ...tasks
        .filter((t) => t.completed)
        .slice(0, 5)
        .map((t) => ({ id: t.id, type: 'task', title: `Completed: ${t.title}`, createdAt: t.updatedAt || t.createdAt })),
    ];

    return items
      .filter((i) => i.createdAt)
      .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0))
      .slice(0, 6);
  }, [resumeHistory, interviewHistory, notes, tasks]);

  const firstName = (profile?.name || user?.displayName || 'there').split(' ')[0];

  return (
    <div>
      <PageHeader title={`${getGreeting()}, ${firstName} 👋`} description="Here's what's happening in your workspace today." />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={FileText} label="Resume ATS Score" value={latestScore ? `${latestScore}/100` : '—'} color="primary" index={0} />
        <StatCard icon={ListChecks} label="Tasks Completed" value={`${completedTasks}/${tasks.length}`} color="success" index={1} />
        <StatCard icon={StickyNote} label="Notes Saved" value={notes.length} color="secondary" index={2} />
        <StatCard icon={MessagesSquare} label="Interview Sessions" value={interviewHistory.length} color="accent" index={3} />
      </div>

      <div className="mb-6">
        <QuickActions />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <AISuggestionCard />

          {isLoading ? (
            <SkeletonCard />
          ) : (
            <Card>
              <CardHeader title="Task Overview" subtitle="Where your tasks currently stand" />
              <TaskPieChart tasks={tasks} />
            </Card>
          )}

          {isLoading ? <SkeletonCard /> : <ActivityFeed items={activityItems} />}
        </div>

        <div className="space-y-6">
          <MotivationalQuote />
          {isLoading ? <SkeletonCard /> : <UpcomingTasks tasks={tasks} />}
        </div>
      </div>
    </div>
  );
}
