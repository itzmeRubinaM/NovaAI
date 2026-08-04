# NovaAI

**Your AI Productivity & Career Hub**

NovaAI is a full-featured SaaS web application that brings AI-powered resume analysis, cover letter generation, interview preparation, portfolio reviews, career coaching, task management, and note-taking into one polished, Apple/Linear/Notion-inspired workspace.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 **Authentication** | Email/password + Google sign-in, email verification, password reset, protected routes |
| 📄 **AI Resume Analyzer** | Upload a PDF, get an ATS score, strengths/weaknesses, keyword suggestions, formatting review, and a downloadable PDF report |
| ✉️ **AI Cover Letter Generator** | Tailored, ready-to-send cover letters by company, role, job description, and tone |
| 🎤 **AI Interview Preparation** | Role- and difficulty-specific questions with model answers, tips, and saved sessions |
| 🎨 **AI Portfolio Review** | UI, UX, accessibility, and performance scoring with a prioritized improvement report |
| 💬 **AI Career Chat** | Markdown-rendered chat with typing animation, suggested prompts, and persistent history |
| ✅ **Task Manager** | Priorities, categories, due dates, search, filters, and progress tracking |
| 🗒️ **Smart Notes** | Markdown notes with live preview, pin, archive, search |
| 📊 **Analytics** | Pie, bar, and line charts for task stats, study time, and resume score history |
| ⚙️ **Settings** | Profile & avatar, light/dark theme, notification preferences, account deletion |

Built with glassmorphism, gradients, soft shadows, floating background shapes, and Framer Motion micro-interactions throughout — fully responsive, with light and dark mode.

---

## 🛠 Tech Stack

- **React 19** + **Vite**
- **Tailwind CSS** (+ `@tailwindcss/typography`)
- **Framer Motion** for animation
- **React Router v7**
- **Firebase** — Authentication, Firestore, Storage
- **Gemini API** for all AI features
- **React Hook Form** + **Zod** for validation
- **Recharts** for analytics charts
- **jsPDF** + **html2canvas** for PDF export
- **pdfjs-dist** for resume PDF text extraction
- **React Hot Toast**, **Lucide React**, **React Markdown**

---

## 📁 Folder Structure

```
novaai/
├── public/
│   ├── favicon.svg
│   └── robots.txt
├── src/
│   ├── assets/
│   │   └── illustrations/
│   ├── components/
│   │   ├── ui/              # Button, Card, Input, Modal, Badge, Skeleton, Avatar,
│   │   │                     # Dropdown, Tooltip, Tabs, ProgressRing, EmptyState, ThemeToggle
│   │   ├── dashboard/        # StatCard, ActivityFeed, QuickActions, AISuggestionCard,
│   │   │                     # MotivationalQuote, UpcomingTasks
│   │   ├── charts/           # TaskPieChart, StudyBarChart, ResumeScoreLineChart
│   │   └── common/           # ProtectedRoute, AnimatedBackground, PageHeader
│   ├── layout/                # DashboardLayout, AuthLayout, Sidebar, Topbar, MobileNav
│   ├── pages/
│   │   ├── auth/               # Login, Signup, ForgotPassword
│   │   ├── Dashboard.jsx
│   │   ├── ResumeAnalyzer.jsx
│   │   ├── CoverLetterGenerator.jsx
│   │   ├── InterviewPrep.jsx
│   │   ├── PortfolioReview.jsx
│   │   ├── AIChat.jsx
│   │   ├── Notes.jsx
│   │   ├── Tasks.jsx
│   │   ├── Analytics.jsx
│   │   ├── Settings.jsx
│   │   └── NotFound.jsx
│   ├── hooks/                 # useAuth, useTheme, useLocalStorage, useDebounce
│   ├── services/              # geminiService + one service per AI feature + task/note services
│   ├── firebase/               # config, auth, firestore, storage
│   ├── context/                # AuthContext, ThemeContext
│   ├── utils/                  # cn, formatDate, validators, pdfExport, extractPdfText
│   ├── constants/               # navigation, quotes, prompts
│   ├── styles/                   # animations (shared Framer Motion variants)
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .env.example
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── eslint.config.js
└── README.md
```

---

## 🚀 Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy the example file and fill in your own keys:

```bash
cp .env.example .env
```

See [Firebase Setup](#-firebase-setup) and [Gemini API Setup](#-gemini-api-setup) below for where to get each value.

### 3. Run the dev server

```bash
npm run dev
```

The app runs at `http://localhost:5173`.

### 4. Build for production

```bash
npm run build
```

Output is generated in `dist/`.

### 5. Preview the production build locally

```bash
npm run preview
```

### 6. Lint

```bash
npm run lint
```

---

## 🔥 Firebase Setup

1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a new project.
2. Under **Build → Authentication → Sign-in method**, enable **Email/Password** and **Google**.
3. Under **Build → Firestore Database**, create a database (start in production mode).
4. Under **Build → Storage**, enable Storage for avatar uploads.
5. Go to **Project Settings → General → Your apps**, add a **Web app**, and copy the config values into your `.env`:

   ```
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_STORAGE_BUCKET=
   VITE_FIREBASE_MESSAGING_SENDER_ID=
   VITE_FIREBASE_APP_ID=
   VITE_FIREBASE_MEASUREMENT_ID=
   ```

6. **Firestore Security Rules** — each user's data lives under `users/{uid}` and its subcollections. A starting-point rule set:

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;

         match /{subcollection}/{docId} {
           allow read, write: if request.auth != null && request.auth.uid == userId;
         }
       }
     }
   }
   ```

7. **Storage Security Rules** — restrict avatar uploads to their owner:

   ```
   rules_version = '2';
   service firebase.storage {
     match /b/{bucket}/o {
       match /avatars/{userId}/{fileName} {
         allow read: if true;
         allow write: if request.auth != null && request.auth.uid == userId;
       }
     }
   }
   ```

> **Note:** Deleting an account from Settings removes the user's Auth record and top-level Firestore profile document from the client. Subcollections (tasks, notes, resume history, etc.) are **not** cascade-deleted from the client SDK — for production, add a scheduled Cloud Function (e.g. `onUserDeleted`) to clean those up.

---

## 🤖 Gemini API Setup

1. Get an API key from [Google AI Studio](https://aistudio.google.com/apikey).
2. Add it to your `.env`:

   ```
   VITE_GEMINI_API_KEY=your_gemini_api_key
   VITE_GEMINI_MODEL=gemini-3.5-flash
   ```

3. All AI calls go through `src/services/geminiService.js`, which wraps the REST `generateContent` endpoint. You can swap the model by changing `VITE_GEMINI_MODEL` — no code changes required.

> **Security note:** this project calls the Gemini API directly from the browser using a `VITE_`-prefixed key, which means the key is visible in client-side requests. That's fine for prototyping, but for a real production deployment you should proxy AI calls through a backend (e.g. a Firebase Cloud Function) so your API key is never exposed to the client.

---

## ☁️ Deploy

### Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
firebase init hosting   # choose "dist" as your public directory, configure as a single-page app
npm run build
firebase deploy
```

### Vercel

```bash
npm install -g vercel
vercel
```

Set your `VITE_*` environment variables in the Vercel dashboard under **Project → Settings → Environment Variables**.

### Netlify

- Build command: `npm run build`
- Publish directory: `dist`
- Add your `VITE_*` environment variables under **Site settings → Environment variables**.

---

## 📸 Screenshots

> Add screenshots of your running app here once deployed — for example:
>
> - `docs/screenshots/dashboard.png` — Dashboard overview
> - `docs/screenshots/resume-analyzer.png` — AI Resume Analyzer results
> - `docs/screenshots/ai-chat.png` — AI Career Chat
> - `docs/screenshots/tasks.png` — Task Manager
>
> Then embed them here:
>
> ```md
> ![Dashboard](docs/screenshots/dashboard.png)
> ```

---

## 🧩 Design System

| Token | Value |
|---|---|
| Background | `#0B1120` |
| Primary | `#7C3AED` |
| Secondary | `#22D3EE` |
| Accent | `#F59E0B` |
| Success | `#10B981` |
| Danger | `#EF4444` |

Glassmorphism cards, animated gradient backgrounds, floating blurred shapes, soft shadows, and consistent rounded-2xl/3xl radii are defined centrally in `tailwind.config.js` and `src/index.css`.

---

## 📄 License

This project was generated as a starter template. Use it, modify it, and ship it as your own.
