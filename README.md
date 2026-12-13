<div align="center">

<img src="public/favicon.svg" width="74" alt="NovaAI">

# NovaAI

**From a first résumé review to a practice interview.**

![React](https://img.shields.io/badge/React-19-22D3EE?style=flat-square)
![Vite](https://img.shields.io/badge/Vite-7C3AED?style=flat-square&logo=vite&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-F59E0B?style=flat-square&logo=firebase&logoColor=111827)
![Gemini](https://img.shields.io/badge/Gemini-4338CA?style=flat-square)

[Workspace](#workspace) · [Quick start](#quick-start) · [Setup and deployment](#configuration) · [Source map](#source-map)

</div>

## Workspace

Pick a role you want to apply for. Review a sample résumé, draft a letter for that role and use the interview questions to decide what to practise next.

| Goal | Start here | What to explore |
| --- | --- | --- |
| Improve an application | [Résumé analyzer](src/pages/ResumeAnalyzer.jsx) · [Cover letter](src/pages/CoverLetterGenerator.jsx) | PDF text extraction, feedback and role-specific drafts |
| Prepare for interviews | [Interview prep](src/pages/InterviewPrep.jsx) · [Career chat](src/pages/AIChat.jsx) | Practice questions, sample answers and follow-up prompts |
| Review a body of work | [Portfolio review](src/pages/PortfolioReview.jsx) | Suggestions for presenting projects |
| Plan the next session | [Tasks](src/pages/Tasks.jsx) · [Notes](src/pages/Notes.jsx) · [Analytics](src/pages/Analytics.jsx) | Action items, notes and progress charts |

> [!IMPORTANT]
> AI requests can send document text and prompts to Gemini. Use synthetic résumés for demos. Review generated claims before using them in an application. Scores are estimates and cannot predict an employer’s decision.

## Quick start

```sh
git clone https://github.com/itzmeRubinaM/NovaAI.git
cd NovaAI
npm ci
```

Follow the [configuration guide](#configuration) before starting the app. Use a local environment file and keep it out of Git. Values prefixed with `VITE_` reach browser code. Move Gemini calls behind an authenticated backend before a public deployment.

| Command | Action |
| --- | --- |
| 
pm run dev` | Start Vite |
| 
pm run lint` | Check the source with ESLint |
| 
pm run build` | Build into `dist/` |
| 
pm run preview` | Serve the built site locally |

## Source map

- [App routing](src/App.jsx) and [protected routes](src/components/common/ProtectedRoute.jsx) connect views with the [authentication context](src/context/AuthContext.jsx).
- [Prompts](src/constants/prompts.js) and the [Gemini service](src/services/geminiService.js) control what the model receives.
- [Firebase modules](src/firebase) cover authentication, Firestore and storage. [Chart components](src/components/charts) render analytics with Recharts.

<details>
<summary><strong>Full feature list and implementation stack</strong></summary>

| Feature | Description |
|---|---|
| **Authentication** | Email/password + Google sign-in, email verification, password reset, protected routes |
| **AI Resume Analyzer** | Upload a PDF, get an ATS score, strengths/weaknesses, keyword suggestions, formatting review, and a downloadable PDF report |
| **AI Cover Letter Generator** | Tailored, ready-to-send cover letters by company, role, job description, and tone |
| **AI Interview Preparation** | Role- and difficulty-specific questions with model answers, tips, and saved sessions |
| **AI Portfolio Review** | UI, UX, accessibility, and performance scoring with a prioritized improvement report |
| **AI Career Chat** | Markdown-rendered chat with typing animation, suggested prompts, and persistent history |
| **Task Manager** | Priorities, categories, due dates, search, filters, and progress tracking |
| **Smart Notes** | Markdown notes with live preview, pin, archive, search |
| **Analytics** | Pie, bar, and line charts for task stats, study time, and resume score history |
| **Settings** | Profile & avatar, light/dark theme, notification preferences, account deletion |

Built with glassmorphism, gradients, soft shadows, floating background shapes, and Framer Motion micro-interactions throughout — fully responsive, with light and dark mode.


### Technology stack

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

</details>

## Configuration

### Firebase Setup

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

### Gemini API Setup

1. Get an API key from [Google AI Studio](https://aistudio.google.com/apikey).
2. Add it to your `.env`:

   ```
   VITE_GEMINI_API_KEY=your_gemini_api_key
   VITE_GEMINI_MODEL=gemini-3.5-flash
   ```

3. All AI calls go through `src/services/geminiService.js`, which wraps the REST `generateContent` endpoint. You can swap the model by changing `VITE_GEMINI_MODEL` — no code changes required.

> **Security note:** this project calls the Gemini API directly from the browser using a `VITE_`-prefixed key, which means the key is visible in client-side requests. That's fine for prototyping, but for a real production deployment you should proxy AI calls through a backend (e.g. a Firebase Cloud Function) so your API key is never exposed to the client.

---

### Deploy

#### Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
firebase init hosting   # choose "dist" as your public directory, configure as a single-page app
npm run build
firebase deploy
```

#### Vercel

```bash
npm install -g vercel
vercel
```

Set your `VITE_*` environment variables in the Vercel dashboard under **Project → Settings → Environment Variables**.

#### Netlify

- Build command: 
pm run build`
- Publish directory: `dist`
- Add your `VITE_*` environment variables under **Site settings → Environment variables**.

---


## Design System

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

## License

This project was generated as a starter template. Use it, modify it, and ship it as your own.
