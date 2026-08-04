import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { ListChecks, Plus, Search, Trash2, Edit3, Calendar, CheckCircle2, Circle } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader';
import Card from '../components/ui/Card';
import Input, { Textarea } from '../components/ui/Input';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { SkeletonList } from '../components/ui/Skeleton';
import { taskSchema } from '../utils/validators';
import { subscribeToTasks, addTask, updateTask, deleteTask, toggleTaskComplete } from '../services/taskService';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import { formatDate } from '../utils/formatDate';
import { cn } from '../utils/cn';

const CATEGORIES = ['General', 'Job Search', 'Interview Prep', 'Networking', 'Skill Building', 'Personal'];
const PRIORITIES = [
  { id: 'low', label: 'Low', variant: 'secondary' },
  { id: 'medium', label: 'Medium', variant: 'warning' },
  { id: 'high', label: 'High', variant: 'danger' },
];

function TaskModal({ isOpen, onClose, onSave, initialValues }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: initialValues || { title: '', description: '', priority: 'medium', category: 'General', dueDate: '' },
  });

  useEffect(() => {
    reset(initialValues || { title: '', description: '', priority: 'medium', category: 'General', dueDate: '' });
  }, [initialValues, reset, isOpen]);

  async function onSubmit(values) {
    await onSave(values);
    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialValues ? 'Edit Task' : 'New Task'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Title" placeholder="What needs to be done?" error={errors.title?.message} {...register('title')} />
        <Textarea label="Description" placeholder="Add more detail (optional)" rows={3} {...register('description')} />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Priority</label>
            <select
              {...register('priority')}
              className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              {PRIORITIES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Category</label>
            <select
              {...register('category')}
              className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <Input label="Due Date" type="date" icon={Calendar} {...register('dueDate')} />

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Save Task
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default function Tasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    if (!user?.uid) return undefined;
    const unsubscribe = subscribeToTasks(user.uid, (data) => {
      setTasks(data);
      setIsLoading(false);
    });
    return unsubscribe;
  }, [user?.uid]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (categoryFilter !== 'All' && task.category !== categoryFilter) return false;
      if (statusFilter === 'Completed' && !task.completed) return false;
      if (statusFilter === 'Pending' && task.completed) return false;
      if (debouncedSearch.trim() && !task.title?.toLowerCase().includes(debouncedSearch.toLowerCase())) return false;
      return true;
    });
  }, [tasks, categoryFilter, statusFilter, debouncedSearch]);

  const completedCount = tasks.filter((t) => t.completed).length;
  const progress = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  async function handleSave(values) {
    try {
      if (editingTask) {
        await updateTask(user.uid, editingTask.id, values);
        toast.success('Task updated');
      } else {
        await addTask(user.uid, values);
        toast.success('Task added');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to save task');
    }
  }

  async function handleDelete(id) {
    try {
      await deleteTask(user.uid, id);
      toast.success('Task deleted');
    } catch {
      toast.error('Failed to delete task');
    }
  }

  return (
    <div>
      <PageHeader
        title="Task Manager"
        description="Organize your job search and career goals."
        icon={ListChecks}
        actions={
          <Button
            icon={Plus}
            onClick={() => {
              setEditingTask(null);
              setIsModalOpen(true);
            }}
          >
            Add Task
          </Button>
        }
      />

      <Card className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Overall Progress</span>
          <span className="text-sm font-semibold text-primary">{progress}%</span>
        </div>
        <div className="h-2.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="h-full gradient-primary rounded-full"
          />
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
          {completedCount} of {tasks.length} tasks completed
        </p>
      </Card>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks…"
            aria-label="Search tasks"
            className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-white/[0.03] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-white/[0.03] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-white/[0.03] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {isLoading ? (
        <Card>
          <SkeletonList count={4} />
        </Card>
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="No tasks found"
          description="Add a task or adjust your filters."
          actionLabel="Add Task"
          onAction={() => setIsModalOpen(true)}
        />
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {filteredTasks.map((task) => {
              const priorityMeta = PRIORITIES.find((p) => p.id === task.priority) || PRIORITIES[1];
              const isOverdue = task.dueDate && !task.completed && new Date(task.dueDate) < new Date();

              return (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <Card className="!p-4 flex items-start gap-4">
                    <button
                      onClick={() => toggleTaskComplete(user.uid, task.id, !task.completed)}
                      aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
                      className="mt-0.5 shrink-0"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-success" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 hover:text-primary transition-colors" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <p
                        className={cn(
                          'text-sm font-semibold text-slate-900 dark:text-white',
                          task.completed && 'line-through text-slate-400 dark:text-slate-500'
                        )}
                      >
                        {task.title}
                      </p>
                      {task.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{task.description}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 mt-2.5">
                        <Badge variant={priorityMeta.variant} size="sm">
                          {priorityMeta.label}
                        </Badge>
                        <Badge variant="neutral" size="sm">
                          {task.category}
                        </Badge>
                        {task.dueDate && (
                          <span className={cn('text-xs font-medium flex items-center gap-1', isOverdue ? 'text-danger' : 'text-slate-400')}>
                            <Calendar className="w-3 h-3" />
                            {formatDate(task.dueDate)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => {
                          setEditingTask({
                            id: task.id,
                            title: task.title,
                            description: task.description,
                            priority: task.priority,
                            category: task.category,
                            dueDate: task.dueDate || '',
                          });
                          setIsModalOpen(true);
                        }}
                        aria-label="Edit task"
                        className="p-2 rounded-lg text-slate-400 hover:text-primary hover:bg-primary/10 transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(task.id)}
                        aria-label="Delete task"
                        className="p-2 rounded-lg text-slate-400 hover:text-danger hover:bg-danger/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        initialValues={editingTask}
      />
    </div>
  );
}
