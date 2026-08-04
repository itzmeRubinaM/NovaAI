import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, Sparkles, Link2, Palette, MousePointerClick, Accessibility, Gauge, ClipboardList } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader';
import Card, { CardHeader } from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import ProgressRing from '../components/ui/ProgressRing';
import { portfolioSchema } from '../utils/validators';
import { analyzePortfolio, savePortfolioReview } from '../services/portfolioService';
import { useAuth } from '../hooks/useAuth';

const NOTE_SECTIONS = [
  { key: 'uiNotes', title: 'UI Notes', icon: Palette },
  { key: 'uxNotes', title: 'UX Notes', icon: MousePointerClick },
  { key: 'accessibilityNotes', title: 'Accessibility Notes', icon: Accessibility },
  { key: 'performanceNotes', title: 'Performance Notes', icon: Gauge },
];

export default function PortfolioReview() {
  const { user } = useAuth();
  const [review, setReview] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(portfolioSchema),
    defaultValues: { url: '' },
  });

  async function onSubmit(values) {
    setIsAnalyzing(true);
    setReview(null);
    try {
      const result = await analyzePortfolio(values.url);
      setReview(result);
      if (user?.uid) {
        savePortfolioReview(user.uid, { url: values.url, review: result }).catch((err) =>
          console.error('Failed to save portfolio review', err)
        );
      }
    } catch (err) {
      toast.error(err.message || 'Failed to analyze portfolio');
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <div>
      <PageHeader title="AI Portfolio Review" description="Get expert-level feedback on your portfolio or personal site." icon={Layers} />

      <Card className="mb-6">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col sm:flex-row items-end gap-4">
          <div className="w-full sm:flex-1">
            <Input
              label="Portfolio URL"
              icon={Link2}
              placeholder="https://yourportfolio.com"
              error={errors.url?.message}
              {...register('url')}
            />
          </div>
          <Button type="submit" icon={Sparkles} isLoading={isAnalyzing} className="w-full sm:w-auto">
            Analyze
          </Button>
        </form>
      </Card>

      {isAnalyzing && (
        <Card className="py-16 flex flex-col items-center text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center mb-5 shadow-glow"
          >
            <Sparkles className="w-6 h-6 text-white" />
          </motion.div>
          <h3 className="font-display font-semibold text-slate-900 dark:text-white">Reviewing your portfolio…</h3>
        </Card>
      )}

      <AnimatePresence>
        {!isAnalyzing && review && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <Card>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-6">
                <div className="flex flex-col items-center gap-2">
                  <ProgressRing value={review.uiScore} size={96} strokeWidth={8} />
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">UI Score</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <ProgressRing value={review.uxScore} size={96} strokeWidth={8} />
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">UX Score</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <ProgressRing value={review.accessibilityScore} size={96} strokeWidth={8} />
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Accessibility</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <ProgressRing value={review.performanceScore} size={96} strokeWidth={8} />
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Performance</span>
                </div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 text-center max-w-2xl mx-auto leading-relaxed">
                {review.summary}
              </p>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {NOTE_SECTIONS.map((section) => (
                <Card key={section.key}>
                  <CardHeader title={section.title} icon={section.icon} />
                  <ul className="space-y-2.5">
                    {review[section.key]?.map((item, i) => (
                      <li key={i} className="text-sm text-slate-700 dark:text-slate-200 pl-4 border-l-2 border-primary/30">
                        {item}
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>

            <Card>
              <CardHeader title="Improvement Report" subtitle="Prioritized, actionable next steps" icon={ClipboardList} />
              <ol className="space-y-2.5">
                {review.improvementReport?.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-200">
                    <span className="w-6 h-6 rounded-full gradient-primary text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    {item}
                  </li>
                ))}
              </ol>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
