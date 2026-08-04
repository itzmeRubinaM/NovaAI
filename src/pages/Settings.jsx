import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, User, Palette, Bell, ShieldAlert, Camera, Mail, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader';
import Card, { CardHeader } from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';
import Modal from '../components/ui/Modal';
import Tabs from '../components/ui/Tabs';
import ThemeToggle from '../components/ui/ThemeToggle';
import { profileSchema } from '../utils/validators';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { updateUserProfile } from '../firebase/firestore';
import { uploadAvatar } from '../firebase/storage';
import { deleteAccount, resendVerificationEmail } from '../firebase/auth';

function ProfileTab() {
  const { user, profile, refreshProfile } = useAuth();
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const fileInputRef = useRef(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: profile?.name || user?.displayName || '',
      bio: profile?.bio || '',
      jobTitle: profile?.jobTitle || '',
    },
  });

  async function onSubmit(values) {
    try {
      await updateUserProfile(user.uid, values);
      await refreshProfile();
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    }
  }

  async function handleAvatarChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploadingAvatar(true);
    try {
      const url = await uploadAvatar(user.uid, file);
      await updateUserProfile(user.uid, { photoURL: url });
      await refreshProfile();
      toast.success('Avatar updated');
    } catch (err) {
      toast.error(err.message || 'Failed to upload avatar');
    } finally {
      setIsUploadingAvatar(false);
    }
  }

  async function handleResendVerification() {
    try {
      await resendVerificationEmail();
      toast.success('Verification email sent');
    } catch (err) {
      toast.error(err.message || 'Failed to send verification email');
    }
  }

  return (
    <Card>
      <CardHeader title="Profile" subtitle="Manage your personal information" icon={User} />

      <div className="flex items-center gap-5 mb-6">
        <div className="relative">
          <Avatar name={profile?.name || user?.displayName} src={profile?.photoURL || user?.photoURL} size="xl" />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploadingAvatar}
            aria-label="Change avatar"
            className="absolute bottom-0 right-0 w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white shadow-lg border-2 border-white dark:border-background disabled:opacity-60"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
        </div>
        <div>
          <p className="font-display font-semibold text-slate-900 dark:text-white">{profile?.name || user?.displayName}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5" /> {user?.email}
          </p>
          {user?.emailVerified ? (
            <span className="inline-flex items-center gap-1 text-xs text-success font-medium mt-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Verified
            </span>
          ) : (
            <button onClick={handleResendVerification} className="text-xs text-primary font-medium mt-1 hover:underline">
              Resend verification email
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Full Name" error={errors.name?.message} {...register('name')} />
        <Input label="Job Title" placeholder="e.g. Senior Product Designer" {...register('jobTitle')} />
        <Input label="Bio" placeholder="A short line about you" {...register('bio')} />
        <Button type="submit" isLoading={isSubmitting}>
          Save Changes
        </Button>
      </form>
    </Card>
  );
}

function ThemeTab() {
  const { isDark } = useTheme();
  return (
    <Card>
      <CardHeader title="Appearance" subtitle="Customize how NovaAI looks" icon={Palette} />
      <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03]">
        <div>
          <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{isDark ? 'Dark Mode' : 'Light Mode'}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Toggle between light and dark themes</p>
        </div>
        <ThemeToggle />
      </div>
    </Card>
  );
}

function NotificationsTab() {
  const { user, profile, refreshProfile } = useAuth();
  const [preferences, setPreferences] = useState({
    productUpdates: profile?.notifications?.productUpdates ?? true,
    taskReminders: profile?.notifications?.taskReminders ?? true,
    aiSuggestions: profile?.notifications?.aiSuggestions ?? true,
  });

  const OPTIONS = [
    { key: 'productUpdates', label: 'Product Updates', description: 'News about new NovaAI features' },
    { key: 'taskReminders', label: 'Task Reminders', description: 'Reminders for upcoming due dates' },
    { key: 'aiSuggestions', label: 'AI Suggestions', description: 'Personalized career tips and nudges' },
  ];

  async function handleToggle(key) {
    const next = { ...preferences, [key]: !preferences[key] };
    setPreferences(next);
    try {
      await updateUserProfile(user.uid, { notifications: next });
      await refreshProfile();
    } catch {
      toast.error('Failed to update preference');
      setPreferences(preferences);
    }
  }

  return (
    <Card>
      <CardHeader title="Notifications" subtitle="Choose what you want to hear about" icon={Bell} />
      <div className="space-y-3">
        {OPTIONS.map((option) => (
          <div key={option.key} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03]">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{option.label}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{option.description}</p>
            </div>
            <button
              onClick={() => handleToggle(option.key)}
              role="switch"
              aria-checked={preferences[option.key]}
              className={`relative w-12 h-7 rounded-full transition-colors ${
                preferences[option.key] ? 'gradient-primary' : 'bg-slate-300 dark:bg-white/10'
              }`}
            >
              <motion.span
                layout
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className="absolute top-1 w-5 h-5 rounded-full bg-white shadow-md"
                style={{ left: preferences[option.key] ? 'calc(100% - 1.5rem)' : '0.25rem' }}
              />
            </button>
          </div>
        ))}
      </div>
    </Card>
  );
}

function DangerZoneTab() {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [password, setPassword] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await deleteAccount(password);
      toast.success('Your account has been deleted');
      navigate('/login');
    } catch (err) {
      toast.error(err.message || 'Failed to delete account');
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <Card className="border-danger/20">
      <CardHeader title="Danger Zone" subtitle="Irreversible actions" icon={ShieldAlert} />
      <div className="p-4 rounded-2xl bg-danger/5 border border-danger/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Delete Account</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Permanently delete your account and all associated data. This cannot be undone.
          </p>
        </div>
        <Button variant="danger" size="sm" onClick={() => setIsModalOpen(true)} className="shrink-0">
          Delete Account
        </Button>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Delete your account?"
        description="This will permanently remove your profile and data. Type DELETE to confirm."
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" isLoading={isDeleting} disabled={confirmText !== 'DELETE'} onClick={handleDelete}>
              Delete Permanently
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label='Type "DELETE" to confirm'
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="DELETE"
          />
          <Input
            label="Password (if you signed up with email)"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your current password"
          />
        </div>
      </Modal>
    </Card>
  );
}

export default function Settings() {
  return (
    <div>
      <PageHeader title="Settings" description="Manage your profile, appearance, and account." icon={SettingsIcon} />

      <Tabs
        tabs={[
          { id: 'profile', label: 'Profile', icon: User, content: <ProfileTab /> },
          { id: 'theme', label: 'Theme', icon: Palette, content: <ThemeTab /> },
          { id: 'notifications', label: 'Notifications', icon: Bell, content: <NotificationsTab /> },
          { id: 'danger', label: 'Danger Zone', icon: ShieldAlert, content: <DangerZoneTab /> },
        ]}
        defaultTab="profile"
      />
    </div>
  );
}
