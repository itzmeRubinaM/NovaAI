import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';

const SUGGESTIONS = [
  {
    text: "Your resume hasn't been analyzed in a while. Run a fresh check to catch new ATS keyword trends.",
    cta: 'Analyze Resume',
    path: '/resume-analyzer',
  },
  {
    text: 'Practicing 5 interview questions a day compounds fast. Start a quick session now.',
    cta: 'Start Practicing',
    path: '/interview-prep',
  },
  {
    text: 'A tailored cover letter can lift response rates significantly. Generate one for your next application.',
    cta: 'Write Cover Letter',
    path: '/cover-letter',
  },
];

export default function AISuggestionCard() {
  const navigate = useNavigate();
  const [suggestion] = useState(() => SUGGESTIONS[Math.floor(Math.random() * SUGGESTIONS.length)]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="relative overflow-hidden rounded-3xl p-6 gradient-bg-animated text-white shadow-glow"
    >
      <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/10 blur-2xl" />
      <div className="relative flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-white/70 mb-1">AI Suggestion</p>
          <p className="text-sm font-medium leading-relaxed mb-4">{suggestion.text}</p>
          <button
            onClick={() => navigate(suggestion.path)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold bg-white/15 hover:bg-white/25 backdrop-blur px-4 py-2 rounded-xl transition-colors"
          >
            {suggestion.cta}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
