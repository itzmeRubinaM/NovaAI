import { useState, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Sparkles, Copy, Download, Building2, Briefcase, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader';
import Card, { CardHeader } from '../components/ui/Card';
import Input, { Textarea } from '../components/ui/Input';
import Button from '../components/ui/Button';
import { coverLetterSchema } from '../utils/validators';
import { generateCoverLetter, saveCoverLetter } from '../services/coverLetterService';
import { exportTextToPdf } from '../utils/pdfExport';
import { useAuth } from '../hooks/useAuth';
import { cn } from '../utils/cn';

const TONES = [
  { id: 'professional', label: 'Professional' },
  { id: 'enthusiastic', label: 'Enthusiastic' },
  { id: 'concise', label: 'Concise' },
  { id: 'confident', label: 'Confident' },
];

export default function CoverLetterGenerator() {
  const { user } = useAuth();
  const [letter, setLetter] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const lettersMeta = useRef({ company: '', role: '' });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(coverLetterSchema),
    defaultValues: { company: '', role: '', jobDescription: '', tone: 'professional' },
  });

  async function onSubmit(values) {
    setIsGenerating(true);
    setLetter('');
    try {
      const result = await generateCoverLetter(values);
      setLetter(result);
      lettersMeta.current = { company: values.company, role: values.role };

      if (user?.uid) {
        saveCoverLetter(user.uid, { ...values, content: result }).catch((err) =>
          console.error('Failed to save cover letter', err)
        );
      }
    } catch (err) {
      toast.error(err.message || 'Failed to generate cover letter');
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(letter);
    setIsCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setIsCopied(false), 2000);
  }

  function handleDownload() {
    const { company, role } = lettersMeta.current;
    exportTextToPdf(letter, `cover-letter-${company || 'novaai'}.pdf`.replace(/\s+/g, '-').toLowerCase(), {
      title: `Cover Letter — ${role || ''} at ${company || ''}`,
    });
  }

  return (
    <div>
      <PageHeader
        title="AI Cover Letter Generator"
        description="Generate a tailored, ready-to-send cover letter in seconds."
        icon={Mail}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Job Details" subtitle="Tell NovaAI about the role" />
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Company" icon={Building2} placeholder="Acme Corp" error={errors.company?.message} {...register('company')} />
              <Input label="Job Role" icon={Briefcase} placeholder="Product Designer" error={errors.role?.message} {...register('role')} />
            </div>

            <Textarea
              label="Job Description"
              placeholder="Paste the job description here…"
              rows={8}
              error={errors.jobDescription?.message}
              {...register('jobDescription')}
            />

            <div>
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Tone</span>
              <Controller
                control={control}
                name="tone"
                render={({ field }) => (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {TONES.map((tone) => (
                      <button
                        key={tone.id}
                        type="button"
                        onClick={() => field.onChange(tone.id)}
                        className={cn(
                          'text-xs font-semibold py-2.5 rounded-xl border transition-colors',
                          field.value === tone.id
                            ? 'gradient-primary text-white border-transparent shadow-lg shadow-primary/20'
                            : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-primary/40'
                        )}
                      >
                        {tone.label}
                      </button>
                    ))}
                  </div>
                )}
              />
            </div>

            <Button type="submit" fullWidth icon={Sparkles} isLoading={isGenerating}>
              Generate Cover Letter
            </Button>
          </form>
        </Card>

        <Card className="flex flex-col">
          <CardHeader
            title="Your Cover Letter"
            subtitle={letter ? 'Ready to copy or download' : 'Your generated letter will appear here'}
            action={
              letter && (
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="ghost" icon={isCopied ? Check : Copy} onClick={handleCopy}>
                    {isCopied ? 'Copied' : 'Copy'}
                  </Button>
                  <Button size="sm" variant="outline" icon={Download} onClick={handleDownload}>
                    PDF
                  </Button>
                </div>
              )
            }
          />

          <div className="flex-1 min-h-[320px]">
            <AnimatePresence mode="wait">
              {isGenerating && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center text-center py-12"
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center mb-4 shadow-glow"
                  >
                    <Sparkles className="w-5 h-5 text-white" />
                  </motion.div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Writing your cover letter…</p>
                </motion.div>
              )}

              {!isGenerating && letter && (
                <motion.div
                  key="letter"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200 max-h-[520px] overflow-y-auto pr-2"
                >
                  {letter}
                </motion.div>
              )}

              {!isGenerating && !letter && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center text-center py-12"
                >
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                    <Mail className="w-6 h-6 text-primary" />
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
                    Fill in the job details and generate a tailored cover letter.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Card>
      </div>
    </div>
  );
}
