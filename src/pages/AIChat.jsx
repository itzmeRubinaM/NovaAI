import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Sparkles, Send, User, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/ui/Button';
import { SUGGESTED_CHAT_PROMPTS, CAREER_CHAT_SYSTEM_PROMPT } from '../constants/prompts';
import { generateContent } from '../services/geminiService';
import { useAuth } from '../hooks/useAuth';
import { subscribeToCollection, createDoc } from '../firebase/firestore';
import { deleteDocById } from '../firebase/firestore';
import { cn } from '../utils/cn';

const COLLECTION = 'chatMessages';

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-2 h-2 rounded-full bg-primary/60"
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}

function ChatBubble({ message }) {
  const isUser = message.role === 'user';
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('flex items-start gap-3', isUser && 'flex-row-reverse')}
    >
      <div
        className={cn(
          'w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5',
          isUser ? 'bg-slate-200 dark:bg-white/10' : 'gradient-primary shadow-lg shadow-primary/20'
        )}
      >
        {isUser ? (
          <User className="w-4 h-4 text-slate-600 dark:text-slate-200" />
        ) : (
          <Sparkles className="w-4 h-4 text-white" />
        )}
      </div>
      <div
        className={cn(
          'max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
          isUser
            ? 'gradient-primary text-white rounded-tr-sm'
            : 'card-base rounded-tl-sm text-slate-700 dark:text-slate-200'
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.text}</p>
        ) : (
          <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-2 prose-ul:my-2 prose-headings:my-2">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.text}</ReactMarkdown>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function AIChat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (!user?.uid) return undefined;
    const unsubscribe = subscribeToCollection(user.uid, COLLECTION, setMessages, {
      orderByField: 'createdAt',
      direction: 'asc',
    });
    return unsubscribe;
  }, [user?.uid]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendMessage = useCallback(
    async (text) => {
      const trimmed = text.trim();
      if (!trimmed || !user?.uid) return;

      setInput("");

await createDoc(user.uid, COLLECTION, {
  role: "user",
  text: trimmed,
});

const history = [
  ...messages.map((m) => ({
    role: m.role === "user" ? "user" : "model",
    text: m.text,
  })),
  {
    role: "user",
    text: trimmed,
  },
];

      try {
setIsTyping(true);

const reply = await generateContent(trimmed, {
  systemInstruction: CAREER_CHAT_SYSTEM_PROMPT,
  history,
  temperature: 0.8,
});

setMessages((prev) => [
  ...prev,
  {
    id: Date.now(),
    role: "model",
    text: reply,
  },
]);

await createDoc(user.uid, COLLECTION, {
  role: "user",
  text: trimmed,
});


console.log("Saving AI reply...");

await createDoc(user.uid, COLLECTION, {
  role: "model",
  text: reply,
});

console.log("AI reply saved!");

      } catch (err) {
        toast.error(err.message || 'Something went wrong. Please try again.');
      } finally {
        setIsTyping(false);
      }
    },
    [messages, user?.uid]
  );

  async function handleClearChat() {
    if (!user?.uid) return;
    try {
      await Promise.all(messages.map((m) => deleteDocById(user.uid, COLLECTION, m.id)));
      toast.success('Chat cleared');
    } catch {
      toast.error('Failed to clear chat');
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <PageHeader
        title="AI Career Chat"
        description="Ask anything about your career, resume, or job search."
        icon={Sparkles}
        actions={
          messages.length > 0 && (
            <Button variant="ghost" size="sm" icon={Trash2} onClick={handleClearChat}>
              Clear
            </Button>
          )
        }
      />

      <div ref={scrollRef} className="flex-1 overflow-y-auto card-base p-5 space-y-5 mb-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="w-14 h-14 rounded-3xl gradient-primary flex items-center justify-center mb-4 shadow-glow">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-display font-semibold text-slate-900 dark:text-white mb-1.5">How can I help today?</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 max-w-sm">
              Ask about your career, resume, interviews, or anything in between.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-lg">
              {SUGGESTED_CHAT_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="text-left text-xs font-medium text-slate-600 dark:text-slate-300 p-3 rounded-xl border border-slate-200 dark:border-white/10 hover:border-primary/40 hover:bg-primary/5 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            <AnimatePresence initial={false}>
              {messages.map((message) => (
                <ChatBubble key={message.id} message={message} />
              ))}
            </AnimatePresence>
            {isTyping && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div className="card-base rounded-tl-sm">
                  <TypingIndicator />
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex items-center gap-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask NovaAI anything about your career…"
          aria-label="Chat message"
          className="flex-1 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-white/[0.03] px-5 py-3.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
        />
        <Button type="submit" size="icon" icon={Send} disabled={!input.trim() || isTyping} aria-label="Send message" />
      </form>
    </div>
  );
}
