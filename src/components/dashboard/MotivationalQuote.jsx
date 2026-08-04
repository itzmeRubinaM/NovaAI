import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';
import { getQuoteOfTheDay } from '../../constants/quotes';

export default function MotivationalQuote() {
  const quote = getQuoteOfTheDay();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="card-base p-6 relative overflow-hidden"
    >
      <Quote className="w-8 h-8 text-primary/20 absolute top-4 right-4" />
      <p className="text-sm font-medium text-slate-700 dark:text-slate-200 leading-relaxed italic pr-6">
        &ldquo;{quote.text}&rdquo;
      </p>
      <p className="text-xs text-slate-400 dark:text-slate-500 mt-3 font-medium">— {quote.author}</p>
    </motion.div>
  );
}
