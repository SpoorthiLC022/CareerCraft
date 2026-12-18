import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, Briefcase, Bookmark, CheckCircle2, AlertCircle, Info } from "lucide-react";
import toast from "react-hot-toast";
import { loadUserResume } from "../utils/resumeStorage";

const ROLE_TEMPLATES = [
  {
    id: "role-frontend",
    title: "Frontend Engineer",
    type: "Full-time",
    location: "Remote / Hybrid",
    skills: ["React", "JavaScript", "TypeScript", "HTML", "CSS", "Tailwind CSS", "Git"],
    description: "Build accessible, responsive web interfaces using React, TypeScript, and modern CSS.",
  },
  {
    id: "role-fullstack",
    title: "Full-Stack Web Developer",
    type: "Full-time",
    location: "Hybrid",
    skills: ["React", "Node.js", "Express", "SQL", "REST API", "Git", "Docker"],
    description: "Design end-to-end web applications, REST APIs, and relational/NoSQL data models.",
  },
  {
    id: "role-backend",
    title: "Backend Node.js Developer",
    type: "Full-time",
    location: "Remote",
    skills: ["Node.js", "Express", "PostgreSQL", "MySQL", "MongoDB", "Docker", "JWT"],
    description: "Develop scalable backend services, authentication flows, and database integrations.",
  },
  {
    id: "role-python-ml",
    title: "Python & Data Engineer",
    type: "Contract",
    location: "Remote",
    skills: ["Python", "SQL", "Pandas", "Scikit-learn", "FastAPI", "Docker"],
    description: "Build data pipelines, ML inference APIs, and automated analytics workflows.",
  },
];

const JobMatch = ({ user }) => {
  const [userSkills, setUserSkills] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [customJD, setCustomJD] = useState("");
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const raw = window.localStorage.getItem(`careercraft_saved_jobs_${user?.uid || "guest"}`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    loadUserResume(user?.uid).then((data) => {
      setUserSkills(Array.isArray(data?.skills) ? data.skills : []);
    });
  }, [user?.uid]);

  const normalizedUserSkills = useMemo(
    () => new Set(userSkills.map((s) => s.trim().toLowerCase())),
    [userSkills]
  );

  const scoredRoles = useMemo(() => {
    return ROLE_TEMPLATES.map((role) => {
      const matched = role.skills.filter((s) => normalizedUserSkills.has(s.toLowerCase()));
      const missing = role.skills.filter((s) => !normalizedUserSkills.has(s.toLowerCase()));
      const match = role.skills.length > 0 ? Math.round((matched.length / role.skills.length) * 100) : 0;
      return { ...role, matched, missing, match };
    })
      .filter((role) => {
        const q = searchTerm.trim().toLowerCase();
        const matchesQuery =
          !q ||
          role.title.toLowerCase().includes(q) ||
          role.description.toLowerCase().includes(q) ||
          role.skills.some((s) => s.toLowerCase().includes(q));
        const matchesType = typeFilter === "All" || role.type === typeFilter;
        return matchesQuery && matchesType;
      })
      .sort((a, b) => b.match - a.match);
  }, [normalizedUserSkills, searchTerm, typeFilter]);

  const customAnalysis = useMemo(() => {
    if (!customJD.trim()) return null;
    const jdLower = customJD.toLowerCase();
    const matched = userSkills.filter((skill) => jdLower.includes(skill.toLowerCase()));
    const commonKeywords = ["react", "node.js", "python", "sql", "typescript", "docker", "aws", "git", "express"];
    const jdDetected = commonKeywords.filter((k) => jdLower.includes(k));
    const missing = jdDetected.filter((k) => !normalizedUserSkills.has(k));
    const score =
      jdDetected.length > 0
        ? Math.round(((jdDetected.length - missing.length) / jdDetected.length) * 100)
        : matched.length > 0
          ? 70
          : 0;
    return { matched, missing, score };
  }, [customJD, userSkills, normalizedUserSkills]);

  const toggleSave = (id) => {
    const next = savedIds.includes(id) ? savedIds.filter((x) => x !== id) : [...savedIds, id];
    setSavedIds(next);
    window.localStorage.setItem(`careercraft_saved_jobs_${user?.uid || "guest"}`, JSON.stringify(next));
    toast.success(savedIds.includes(id) ? "Removed from saved roles" : "Role saved");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Role & Job Description Matcher</h1>
          <p className="text-gray-600">
            Matches your saved Resume Builder skills ({userSkills.length} detected) against role profiles or a custom job description.
          </p>
        </div>

        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl flex items-start space-x-3 text-sm text-blue-900">
          <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
          <span>
            Live external job-board feeds (e.g., Adzuna/LinkedIn API) are not connected; below are skill-based role benchmarks and a live custom Job Description matcher.
          </span>
        </div>

        <div className="card p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search by role title or skill (e.g., React, Python, Docker)..."
                className="input-field pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="input-field md:w-48"
            >
              <option value="All">All Types</option>
              <option value="Full-time">Full-time</option>
              <option value="Contract">Contract</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {scoredRoles.map((role, index) => (
              <motion.div
                key={role.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="card p-6"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <Briefcase className="h-5 w-5 text-blue-600" />
                      {role.title}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {role.type} • {role.location}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-blue-600">{role.match}% Match</span>
                    <button
                      onClick={() => toggleSave(role.id)}
                      className={`mt-1 flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg border ${
                        savedIds.includes(role.id)
                          ? "bg-blue-50 border-blue-300 text-blue-700"
                          : "bg-white border-gray-300 text-gray-600"
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      {savedIds.includes(role.id) ? "Saved" : "Save"}
                    </button>
                  </div>
                </div>

                <p className="text-sm text-gray-700 mb-4">{role.description}</p>

                <div className="flex flex-wrap gap-2">
                  {role.skills.map((skill) => {
                    const hasIt = normalizedUserSkills.has(skill.toLowerCase());
                    return (
                      <span
                        key={skill}
                        className={`text-xs px-2.5 py-1 rounded-full font-medium flex items-center gap-1 ${
                          hasIt ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {hasIt ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                        {skill}
                      </span>
                    );
                  })}
                </div>
              </motion.div>
            ))}

            {scoredRoles.length === 0 && (
              <div className="card p-8 text-center text-gray-500">
                No role templates match your search filter.
              </div>
            )}
          </div>

          <div className="card p-6 h-fit">
            <h2 className="text-lg font-bold text-gray-900 mb-2">Custom Job Description Match</h2>
            <p className="text-sm text-gray-600 mb-4">
              Paste any job description to compare it against your saved resume skills.
            </p>
            <textarea
              rows={6}
              value={customJD}
              onChange={(e) => setCustomJD(e.target.value)}
              placeholder="Paste job requirements here..."
              className="input-field mb-4"
            />
            {customAnalysis && (
              <div className="space-y-3 border-t pt-4">
                <p className="text-sm font-semibold text-gray-900">
                  Estimated Skill Overlap: <span className="text-blue-600">{customAnalysis.score}%</span>
                </p>
                {customAnalysis.matched.length > 0 && (
                  <p className="text-xs text-green-700">
                    Matched: {customAnalysis.matched.join(", ")}
                  </p>
                )}
                {customAnalysis.missing.length > 0 && (
                  <p className="text-xs text-amber-700">
                    Missing common keywords: {customAnalysis.missing.join(", ")}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobMatch;
