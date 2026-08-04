import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  UploadCloud,
  Download,
  CheckCircle2,
  XCircle,
  Sparkles,
  Tag,
  AlignLeft,
  Lightbulb,
  RotateCcw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader';
import Card, { CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import ProgressRing from '../components/ui/ProgressRing';
import Badge from '../components/ui/Badge';
import { extractTextFromPdf } from '../utils/extractPdfText';
import { analyzeResume, saveResumeAnalysis } from '../services/resumeService';
import { exportElementToPdf } from '../utils/pdfExport';
import { useAuth } from '../hooks/useAuth';
import { cn } from '../utils/cn';

const STAGES = {
  IDLE: 'idle',
  EXTRACTING: 'extracting',
  ANALYZING: 'analyzing',
  DONE: 'done',
  ERROR: 'error',
};

export default function ResumeAnalyzer() {
  const { user } = useAuth();
  const [stage, setStage] = useState(STAGES.IDLE);
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef(null);
  const reportRef = useRef(null);

  const handleFile = useCallback(
    async (file) => {
      if (!file) return;
      if (file.type !== 'application/pdf') {
        toast.error('Please upload a PDF file.');
        return;
      }

      setFileName(file.name);
      setErrorMessage('');
      setAnalysis(null);
      setStage(STAGES.EXTRACTING);

      try {
        const text = await extractTextFromPdf(file);
        setStage(STAGES.ANALYZING);
        const result = await analyzeResume(text);
        setAnalysis(result);
        setStage(STAGES.DONE);

        if (user?.uid) {
          saveResumeAnalysis(user.uid, result, file.name).catch((err) =>
            console.error('Failed to save resume analysis', err)
          );
        }
      } catch (err) {
        setErrorMessage(err.message || 'Something went wrong while analyzing your resume.');
        setStage(STAGES.ERROR);
      }
    },
    [user?.uid]
  );

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    handleFile(file);
  }

  async function handleDownloadReport() {
    if (!reportRef.current) return;
    try {
      await exportElementToPdf(reportRef.current, `${fileName.replace('.pdf', '') || 'resume'}-analysis-report.pdf`);
      toast.success('Report downloaded');
    } catch {
      toast.error('Failed to generate PDF report');
    }
  }

  function reset() {
    setStage(STAGES.IDLE);
    setAnalysis(null);
    setFileName('');
    setErrorMessage('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  return (
    <div>
      <PageHeader
        title="AI Resume Analyzer"
        description="Upload your resume and get an instant ATS score with actionable feedback."
        icon={FileText}
        actions={
          stage === STAGES.DONE && (
            <>
              <Button variant="outline" size="sm" icon={RotateCcw} onClick={reset}>
                Analyze another
              </Button>
              <Button size="sm" icon={Download} onClick={handleDownloadReport}>
                Download Report
              </Button>
            </>
          )
        }
      />

      {(stage === STAGES.IDLE || stage === STAGES.ERROR) && (
        <Card className="!p-0 overflow-hidden">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              'flex flex-col items-center justify-center text-center py-20 px-6 cursor-pointer transition-colors border-2 border-dashed m-1 rounded-[1.4rem]',
              isDragging ? 'border-primary bg-primary/5' : 'border-slate-200 dark:border-white/10 hover:border-primary/40'
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <div className="w-16 h-16 rounded-3xl gradient-primary flex items-center justify-center mb-5 shadow-glow">
              <UploadCloud className="w-7 h-7 text-white" />
            </div>
            <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white mb-1.5">
              Drop your resume here
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">PDF files only, up to 10MB</p>
            <Button variant="outline" size="sm">
              Browse files
            </Button>
            {stage === STAGES.ERROR && (
              <p className="mt-6 text-sm text-danger flex items-center gap-1.5">
                <XCircle className="w-4 h-4" /> {errorMessage}
              </p>
            )}
          </div>
        </Card>
      )}

      {(stage === STAGES.EXTRACTING || stage === STAGES.ANALYZING) && (
        <Card className="py-16 flex flex-col items-center text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center mb-5 shadow-glow"
          >
            <Sparkles className="w-6 h-6 text-white" />
          </motion.div>
          <h3 className="font-display font-semibold text-slate-900 dark:text-white mb-1.5">
            {stage === STAGES.EXTRACTING ? 'Reading your resume…' : 'Analyzing with AI…'}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">{fileName}</p>
        </Card>
      )}

      <AnimatePresence>
        {stage === STAGES.DONE && analysis && (
          <motion.div
            ref={reportRef}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 bg-background-light dark:bg-background p-1"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-1 flex flex-col items-center justify-center text-center">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-4">Overall ATS Score</p>
                <ProgressRing value={analysis.atsScore} size={150} strokeWidth={12} sublabel="/ 100" />
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-6 leading-relaxed">{analysis.overallSummary}</p>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader title="Section Breakdown" subtitle="Score by resume section" />
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {analysis.sectionScores &&
                    Object.entries(analysis.sectionScores).map(([key, value]) => (
                      <div key={key} className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.03]">
                        <ProgressRing value={value} size={72} strokeWidth={7} />
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 capitalize">{key}</span>
                      </div>
                    ))}
                </div>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader title="Strengths" icon={CheckCircle2} />
                <ul className="space-y-2.5">
                  {analysis.strengths?.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                      <CheckCircle2 className="w-4 h-4 text-success mt-0.5 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </Card>

              <Card>
                <CardHeader title="Weaknesses" icon={XCircle} />
                <ul className="space-y-2.5">
                  {analysis.weaknesses?.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                      <XCircle className="w-4 h-4 text-danger mt-0.5 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            <Card>
              <CardHeader title="Keyword Suggestions" subtitle="Consider weaving these into your resume" icon={Tag} />
              <div className="flex flex-wrap gap-2">
                {analysis.keywordSuggestions?.map((kw) => (
                  <Badge key={kw} variant="primary">
                    {kw}
                  </Badge>
                ))}
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader title="Formatting Review" icon={AlignLeft} />
                <ul className="space-y-2.5">
                  {analysis.formattingReview?.map((item, i) => (
                    <li key={i} className="text-sm text-slate-700 dark:text-slate-200 pl-4 border-l-2 border-secondary/40">
                      {item}
                    </li>
                  ))}
                </ul>
              </Card>

              <Card>
                <CardHeader title="Improvement Tips" icon={Lightbulb} />
                <ul className="space-y-2.5">
                  {analysis.improvementTips?.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                      <span className="w-5 h-5 rounded-full bg-accent/10 text-accent-600 dark:text-accent-400 text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
