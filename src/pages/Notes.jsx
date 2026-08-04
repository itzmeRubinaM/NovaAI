import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { StickyNote, Plus, Search, Pin, Archive, Trash2, PinOff, ArchiveRestore, Eye, Edit3 } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader';
import Card from '../components/ui/Card';
import Input, { Textarea } from '../components/ui/Input';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Tabs from '../components/ui/Tabs';
import EmptyState from '../components/ui/EmptyState';
import { SkeletonCard } from '../components/ui/Skeleton';
import { noteSchema } from '../utils/validators';
import { subscribeToNotes, addNote, updateNote, deleteNote, togglePin, toggleArchive } from '../services/noteService';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import { formatRelativeTime } from '../utils/formatDate';

function NoteEditorModal({ isOpen, onClose, onSave, initialValues }) {
  const [previewMode, setPreviewMode] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(noteSchema),
    defaultValues: initialValues || { title: '', content: '' },
  });

  useEffect(() => {
    reset(initialValues || { title: '', content: '' });
    setPreviewMode(false);
  }, [initialValues, reset, isOpen]);

  const content = watch('content');

  async function onSubmit(values) {
    await onSave(values);
    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialValues ? 'Edit Note' : 'New Note'} size="lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Title" placeholder="Note title" error={errors.title?.message} {...register('title')} />

        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Content (Markdown supported)</span>
          <button
            type="button"
            onClick={() => setPreviewMode((p) => !p)}
            className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-600"
          >
            {previewMode ? <Edit3 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {previewMode ? 'Edit' : 'Preview'}
          </button>
        </div>

        {previewMode ? (
          <div className="min-h-[200px] max-h-[320px] overflow-y-auto rounded-xl border border-slate-200 dark:border-white/10 p-4 prose prose-sm dark:prose-invert max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{content || '*Nothing to preview yet*'}</ReactMarkdown>
          </div>
        ) : (
          <Textarea placeholder="Write in markdown…" rows={10} error={errors.content?.message} {...register('content')} />
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Save Note
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default function Notes() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);
  const [view, setView] = useState('active');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);

  useEffect(() => {
    if (!user?.uid) return undefined;
    const unsubscribe = subscribeToNotes(user.uid, (data) => {
      setNotes(data);
      setIsLoading(false);
    });
    return unsubscribe;
  }, [user?.uid]);

  const filteredNotes = useMemo(() => {
    let result = notes.filter((n) => (view === 'archived' ? n.archived : !n.archived));
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase();
      result = result.filter((n) => n.title?.toLowerCase().includes(q) || n.content?.toLowerCase().includes(q));
    }
    return [...result].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
  }, [notes, view, debouncedSearch]);

  async function handleSave(values) {
    try {
      if (editingNote) {
        await updateNote(user.uid, editingNote.id, values);
        toast.success('Note updated');
      } else {
        await addNote(user.uid, values);
        toast.success('Note created');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to save note');
    }
  }

  async function handleDelete(id) {
    try {
      await deleteNote(user.uid, id);
      toast.success('Note deleted');
    } catch {
      toast.error('Failed to delete note');
    }
  }

  return (
    <div>
      <PageHeader
        title="Smart Notes"
        description="Capture ideas with markdown, pin what matters, archive the rest."
        icon={StickyNote}
        actions={
          <Button
            icon={Plus}
            onClick={() => {
              setEditingNote(null);
              setIsModalOpen(true);
            }}
          >
            New Note
          </Button>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <Tabs
          tabs={[
            { id: 'active', label: 'Active' },
            { id: 'archived', label: 'Archived' },
          ]}
          defaultTab="active"
          onChange={setView}
        />
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes…"
            aria-label="Search notes"
            className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-white/[0.03] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : filteredNotes.length === 0 ? (
        <EmptyState
          icon={StickyNote}
          title={view === 'archived' ? 'No archived notes' : 'No notes yet'}
          description="Create your first note to get started."
          actionLabel="New Note"
          onAction={() => setIsModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {filteredNotes.map((note) => (
              <motion.div
                key={note.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
              >
                <Card hover className="h-full flex flex-col cursor-default">
                  <div className="flex items-start justify-between mb-2">
                    <h3
                      className="font-display font-semibold text-slate-900 dark:text-white line-clamp-1 cursor-pointer"
                      onClick={() => {
                        setEditingNote(note);
                        setIsModalOpen(true);
                      }}
                    >
                      {note.title}
                    </h3>
                    {note.pinned && <Pin className="w-4 h-4 text-accent shrink-0 fill-accent" />}
                  </div>
                  <div className="prose prose-sm dark:prose-invert max-w-none line-clamp-4 flex-1 text-slate-600 dark:text-slate-300 mb-4">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{note.content || '*No content*'}</ReactMarkdown>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-white/10">
                    <span className="text-xs text-slate-400">{formatRelativeTime(note.updatedAt)}</span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => togglePin(user.uid, note.id, !note.pinned)}
                        aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-accent hover:bg-accent/10 transition-colors"
                      >
                        {note.pinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => toggleArchive(user.uid, note.id, !note.archived)}
                        aria-label={note.archived ? 'Restore note' : 'Archive note'}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-secondary-600 hover:bg-secondary/10 transition-colors"
                      >
                        {note.archived ? <ArchiveRestore className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => handleDelete(note.id)}
                        aria-label="Delete note"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-danger hover:bg-danger/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <NoteEditorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        initialValues={editingNote ? { title: editingNote.title, content: editingNote.content } : null}
      />
    </div>
  );
}
