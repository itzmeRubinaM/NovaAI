import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { User, Mail, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthLayout from '../../layout/AuthLayout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { signupSchema } from '../../utils/validators';
import { registerWithEmail } from '../../firebase/auth';
import { mapAuthError } from './Login';

export default function Signup() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', agreeToTerms: false },
  });

  const password = watch('password');
  const strength = getPasswordStrength(password);

  async function onSubmit(values) {
    try {
      await registerWithEmail(values);
      toast.success('Account created! Check your inbox to verify your email.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(mapAuthError(err));
    }
  }

  return (
    <AuthLayout heading="Create your account" subheading="Start building your career toolkit with AI">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Input label="Full name" icon={User} placeholder="Jordan Lee" error={errors.name?.message} {...register('name')} />
        <Input
          label="Email address"
          type="email"
          icon={Mail}
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <div>
          <Input
            label="Password"
            type="password"
            icon={Lock}
            placeholder="Create a strong password"
            error={errors.password?.message}
            {...register('password')}
          />
          {password && (
            <div className="mt-2 flex items-center gap-1.5">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    i < strength.score ? strength.color : 'bg-slate-200 dark:bg-white/10'
                  }`}
                />
              ))}
              <span className="text-[11px] text-slate-500 dark:text-slate-400 ml-1 whitespace-nowrap">{strength.label}</span>
            </div>
          )}
        </div>
        <Input
          label="Confirm password"
          type="password"
          icon={Lock}
          placeholder="Re-enter your password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <label className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            {...register('agreeToTerms')}
            className="w-4 h-4 mt-0.5 rounded border-slate-300 text-primary focus:ring-primary/50"
          />
          <span>
            I agree to the{' '}
            <span className="text-primary font-medium">Terms of Service</span> and{' '}
            <span className="text-primary font-medium">Privacy Policy</span>
          </span>
        </label>
        {errors.agreeToTerms && <p className="text-xs text-danger -mt-2">{errors.agreeToTerms.message}</p>}

        <Button type="submit" fullWidth isLoading={isSubmitting}>
          Create account
        </Button>
      </form>

      <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-primary hover:text-primary-600 transition-colors">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const levels = [
    { label: 'Weak', color: 'bg-danger' },
    { label: 'Fair', color: 'bg-accent' },
    { label: 'Good', color: 'bg-secondary' },
    { label: 'Strong', color: 'bg-success' },
  ];

  return { score, ...levels[Math.max(0, score - 1)] };
}
