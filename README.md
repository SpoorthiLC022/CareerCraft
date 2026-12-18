# CareerCraft — AI-Powered Resume Builder & Career Platform

CareerCraft is a full-stack React + Vite + Firebase web application for building structured resumes, exporting printable PDFs, matching resume skills against target roles or custom job descriptions, and exchanging peer learning skills via SkillSwap.

---

## Features

- **Firebase Authentication (`Login`, `Signup`, `ProtectedRoute`):** Email/password registration, login, logout, and protected routes.
- **Resume Builder (`/resume-builder`):**
  - Six complete sections: **Personal Info**, **Summary**, **Experience**, **Education**, **Skills**, and **Projects**.
  - Template switching (`modern`, `executive`, `creative`, `minimal`) with a live printable preview.
  - Persistent **Save** to Firebase Firestore (`resumes/<uid>`) with automatic `localStorage` fallback.
  - Real client-side **PDF Export** via `html2pdf.js`.
  - Deterministic resume completeness scoring & actionable recommendations.
- **User Dashboard (`/dashboard`):** Displays the logged-in user's name/email, resume completeness score, skills count, experience count, saved roles count, and personalized recommendations.
- **Role & Job Description Matcher (`/job-matches`):** Searches and filters role benchmarks by skill/type, calculates real skill overlap against the user's saved resume, supports custom Job Description matching, and saves target roles.
- **SkillSwap (`/skillswap`) & Profile (`/profile`):** Post/search/delete skill-exchange listings (Firestore + `localStorage` fallback) and update Firebase display name, target role, and bio.

---

## Technology Stack

- **Frontend:** React 18, Vite 4, React Router v6, Tailwind CSS 3, Framer Motion, React Hot Toast, Lucide React, `html2pdf.js`
- **Auth & Database:** Firebase Authentication & Cloud Firestore
- **Optional Backend (`careercraft-frontend/backend/server.cjs`):** Node.js, Express 5, CORS (`POST /api/analyze-resume`, `GET /api/health`)

---

## Local Setup Instructions

### 1. Frontend Setup (`careercraft-frontend/`)
```bash
cd careercraft-frontend
npm install
cp .env.example .env.local
```

Configure `careercraft-frontend/.env.local` with your Firebase Web App credentials:
```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_MEASUREMENT_ID=your-measurement-id
VITE_API_URL=http://localhost:5000
```

Start the frontend dev server:
```bash
npm run dev
```

### 2. Optional Express Backend (`careercraft-frontend/backend/server.cjs`)
```bash
cd careercraft-frontend
node backend/server.cjs
```

---

## Deployment (Vercel)

- **Root Directory:** `careercraft-frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Routing:** Configured in `careercraft-frontend/vercel.json`.
- **Environment Variables:** Add all `VITE_FIREBASE_*` keys in Vercel Project Settings -> Environment Variables.

---

## Known Limitations

- **External Job Board Feeds:** Live third-party job listings (LinkedIn/Indeed/Adzuna) are not connected and require an external job-board API integration; `/job-matches` currently matches against curated role templates and custom pasted Job Descriptions.
- **SkillSwap Messaging:** Peer listings and search are implemented, while real-time chat/scheduling is not yet implemented.
- **AI Analysis:** Resume scoring is currently rule-based/deterministic rather than connected to an external LLM API.
