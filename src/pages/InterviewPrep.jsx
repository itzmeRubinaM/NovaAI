import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { MessagesSquare, Sparkles, ChevronDown, Lightbulb, Save, Briefcase, Gauge } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader';
import Card, { CardHeader } from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { interviewSchema } from '../utils/validators';
import { generateInterviewQuestions, saveInterviewSession } from '../services/interviewService';
import { useAuth } from '../hooks/useAuth';
import { cn } from '../utils/cn';

const DIFFICULTIES = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
];

function QuestionCard({ item, index }) {
  const [isRevealed, setIsRevealed] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="card-base p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="w-7 h-7 rounded-lg bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
            {index + 1}
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">{item.question}</p>
            <Badge variant="secondary" size="sm" className="mt-2">
              {item.category}
            </Badge>
          </div>
        </div>
        <button
          onClick={() => setIsRevealed((prev) => !prev)}
          aria-expanded={isRevealed}
          className="shrink-0 p-2 rounded-lg text-slate-400 hover:text-primary hover:bg-primary/10 transition-colors"
        >
          <ChevronDown className={cn('w-5 h-5 transition-transform', isRevealed && 'rotate-180')} />
        </button>
      </div>

      <AnimatePresence>
        {isRevealed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/10 space-y-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">Model Answer</p>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{item.modelAnswer}</p>
              </div>
              {item.tips?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5 flex items-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5" /> Tips
                  </p>
                  <ul className="space-y-1">
                    {item.tips.map((tip, i) => (
                      <li key={i} className="text-sm text-slate-600 dark:text-slate-300 flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function InterviewPrep() {
  const { user } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [sessionMeta, setSessionMeta] = useState(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(interviewSchema),
    defaultValues: { role: '', difficulty: 'intermediate', questionCount: 8 },
  });

  async function onSubmit(values) {
    setIsGenerating(true);
    setQuestions([]);
    setIsSaved(false);
    try {
      const result = await generateInterviewQuestions(values);
      setQuestions(result);
      setSessionMeta(values);
    } catch (err) {
      toast.error(err.message || 'Failed to generate interview questions');
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleSaveSession() {
    if (!user?.uid || !sessionMeta) return;
    setIsSaving(true);
    try {
      await saveInterviewSession(user.uid, { ...sessionMeta, questions });
      setIsSaved(true);
      toast.success('Session saved to your history');
    } catch (err) {
      toast.error(err.message || 'Failed to save session');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="AI Interview Preparation"
        description="Practice with realistic, role-specific interview questions."
        icon={MessagesSquare}
        actions={
          questions.length > 0 && (
            <Button size="sm" variant="outline" icon={Save} onClick={handleSaveSession} isLoading={isSaving} disabled={isSaved}>
              {isSaved ? 'Saved' : 'Save Session'}
            </Button>
          )
        }
      />

      <Card className="mb-6">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col sm:flex-row items-end gap-4">
          <div className="w-full sm:flex-1">
            <Input label="Job Role" icon={Briefcase} placeholder="e.g. Senior Frontend Engineer" error={errors.role?.message} {...register('role')} />
          </div>
          <div className="w-full sm:w-64">
            <span className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5" /> Difficulty
            </span>
            <Controller
              control={control}
              name="difficulty"
              render={({ field }) => (
                <div className="grid grid-cols-3 gap-2">
                  {DIFFICULTIES.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => field.onChange(d.id)}
                      className={cn(
                        'text-xs font-semibold py-2.5 rounded-xl border transition-colors',
                        field.value === d.id
                          ? 'gradient-primary text-white border-transparent shadow-lg shadow-primary/20'
                          : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-primary/40'
                      )}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              )}
            />
          </div>
          <Button type="submit" icon={Sparkles} isLoading={isGenerating} className="w-full sm:w-auto">
            Generate Questions
          </Button>
        </form>
      </Card>

      {isGenerating && (
        <Card className="py-16 flex flex-col items-center text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center mb-5 shadow-glow"
          >
            <Sparkles className="w-6 h-6 text-white" />
          </motion.div>
          <h3 className="font-display font-semibold text-slate-900 dark:text-white">Preparing your questions…</h3>
        </Card>
      )}

      {!isGenerating && questions.length > 0 && (
        <div className="space-y-4">
          {questions.map((item, index) => (
            <QuestionCard key={index} item={item} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
