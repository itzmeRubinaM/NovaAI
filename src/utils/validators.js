import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

export const signupSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string(),
    agreeToTerms: z.boolean().refine((val) => val === true, 'You must agree to the terms'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
});

export const taskSchema = z.object({
  title: z.string().min(1, 'Task title is required').max(200),
  description: z.string().max(1000).optional(),
  priority: z.enum(['low', 'medium', 'high']),
  category: z.string().min(1, 'Choose a category'),
  dueDate: z.string().optional(),
  completed: z.boolean().optional(),
});

export const noteSchema = z.object({
  title: z.string().min(1, 'Note title is required').max(200),
  content: z.string().max(20000).optional(),
  pinned: z.boolean().optional(),
  archived: z.boolean().optional(),
});

export const coverLetterSchema = z.object({
  company: z.string().min(1, 'Company name is required'),
  role: z.string().min(1, 'Job role is required'),
  jobDescription: z.string().min(20, 'Paste more of the job description for a better result'),
  tone: z.enum(['professional', 'enthusiastic', 'concise', 'confident']).optional(),
});

export const interviewSchema = z.object({
  role: z.string().min(1, 'Job role is required'),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  questionCount: z.number().min(3).max(15).optional(),
});

export const portfolioSchema = z.object({
  url: z.string().min(1, 'Portfolio URL is required').url('Enter a valid URL'),
});

export const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  bio: z.string().max(300).optional(),
  jobTitle: z.string().max(120).optional(),
});
