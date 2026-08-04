import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthLayout from '../../layout/AuthLayout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { forgotPasswordSchema } from '../../utils/validators';
import { resetPassword } from '../../firebase/auth';
import { mapAuthError } from './Login';

export default function ForgotPassword() {
  const [isSent, setIsSent] = useState(false);
  const [sentTo, setSentTo] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  async function onSubmit(values) {
    try {
      await resetPassword(values.email);
      setSentTo(values.email);
      setIsSent(true);
    } catch (err) {
      toast.error(mapAuthError(err));
    }
  }

  return (
    <AuthLayout heading="Reset your password" subheading="We'll email you a link to get back into your account">
      {isSent ? (
        <div className="text-center py-4">
          <div className="w-14 h-14 rounded-2xl bg-success/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-7 h-7 text-success" />
          </div>
          <h3 className="font-display font-semibold text-slate-900 dark:text-white mb-1.5">Check your inbox</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            We sent a password reset link to <span className="font-medium text-slate-700 dark:text-slate-200">{sentTo}</span>.
          </p>
          <Link to="/login">
            <Button variant="outline" fullWidth icon={ArrowLeft}>
              Back to login
            </Button>
          </Link>
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <Input
              label="Email address"
              type="email"
              icon={Mail}
              placeholder="you@example.com"
              error={errors.email?.message}
              {...register('email')}
            />
            <Button type="submit" fullWidth isLoading={isSubmitting}>
              Send reset link
            </Button>
          </form>
          <Link
            to="/login"
            className="flex items-center justify-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-primary mt-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to login
          </Link>
        </>
      )}
    </AuthLayout>
  );
}
