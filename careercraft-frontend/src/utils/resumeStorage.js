import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase/config";

const DEFAULT_RESUME = {
  personal: {
    name: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    portfolio: "",
  },
  summary: "",
  experience: [],
  education: [],
  skills: [],
  projects: [],
};

export function getResumeStorageKey(uid) {
  return `careercraft_resume_${uid || "guest"}`;
}

export async function loadUserResume(uid) {
  const localKey = getResumeStorageKey(uid);
  let localData = null;

  try {
    const raw = window.localStorage.getItem(localKey);
    if (raw) localData = JSON.parse(raw);
  } catch {
    localData = null;
  }

  if (db && uid) {
    try {
      const snap = await getDoc(doc(db, "resumes", uid));
      if (snap.exists()) {
        const remote = snap.data();
        window.localStorage.setItem(localKey, JSON.stringify(remote));
        return { ...DEFAULT_RESUME, ...remote };
      }
    } catch (err) {
      console.warn("Firestore resume read unavailable, using local cache:", err.message);
    }
  }

  return localData ? { ...DEFAULT_RESUME, ...localData } : { ...DEFAULT_RESUME };
}

export async function saveUserResume(uid, payload) {
  const record = {
    ...payload,
    updatedAt: new Date().toISOString(),
  };

  const localKey = getResumeStorageKey(uid);
  window.localStorage.setItem(localKey, JSON.stringify(record));

  let savedToFirestore = false;
  if (db && uid) {
    try {
      await setDoc(doc(db, "resumes", uid), record, { merge: true });
      savedToFirestore = true;
    } catch (err) {
      console.warn("Firestore resume write failed, kept in localStorage:", err.message);
    }
  }

  return { record, savedToFirestore };
}

export function analyzeResumeLocal(resumeData) {
  const personal = resumeData?.personal || {};
  const summary = (resumeData?.summary || "").trim();
  const experience = Array.isArray(resumeData?.experience) ? resumeData.experience : [];
  const education = Array.isArray(resumeData?.education) ? resumeData.education : [];
  const skills = Array.isArray(resumeData?.skills) ? resumeData.skills : [];
  const projects = Array.isArray(resumeData?.projects) ? resumeData.projects : [];

  let score = 15;
  const suggestions = [];

  if (personal.name && personal.email) score += 10;
  else suggestions.push("Complete your full name and email address in Personal Info.");

  if (summary.length >= 60) score += 15;
  else suggestions.push("Write a concise 2–3 sentence Professional Summary (at least 60 characters).");

  if (experience.length > 0) score += Math.min(20, experience.length * 10);
  else suggestions.push("Add at least one work experience or internship entry.");

  const hasMetrics = experience.some((e) => /\d+%|\d+\+/.test(e.description || "")) ||
    projects.some((p) => /\d+%|\d+\+/.test(p.description || ""));
  if (hasMetrics) score += 10;
  else suggestions.push("Quantify achievements with numbers or percentages (e.g., 'improved load time by 30%').");

  if (education.length > 0) score += 10;
  else suggestions.push("Add your Education details (degree and institution).");

  if (skills.length >= 5) score += 10;
  else suggestions.push("List at least 5 relevant technical or domain skills.");

  if (projects.length > 0) score += 10;
  else suggestions.push("Add at least one project with its tech stack and outcome.");

  return {
    score: Math.min(100, score),
    suggestions: suggestions.length > 0 ? suggestions : ["Your resume covers all core sections! Tailor your summary and skills to each target role."],
  };
}
