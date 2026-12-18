import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Users,
  Briefcase,
  FileText,
  Sparkles,
  ArrowRight,
  Target,
  Clock,
} from "lucide-react";
import { loadUserResume, analyzeResumeLocal } from "../utils/resumeStorage";

const Dashboard = ({ user }) => {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    loadUserResume(user?.uid)
      .then((data) => {
        if (active) setResume(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.uid]);

  const analysis = resume ? analyzeResumeLocal(resume) : { score: 0, suggestions: [] };
  const skillsCount = resume?.skills?.length || 0;
  const experienceCount = resume?.experience?.length || 0;
  const savedJobsCount = (() => {
    try {
      const raw = window.localStorage.getItem(`careercraft_saved_jobs_${user?.uid || "guest"}`);
      return raw ? JSON.parse(raw).length : 0;
    } catch {
      return 0;
    }
  })();

  const displayName = user?.displayName || user?.email?.split("@")[0] || "User";

  const stats = [
    {
      name: "Resume Completeness",
      value: loading ? "..." : `${analysis.score}%`,
      icon: TrendingUp,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      name: "Skills Listed",
      value: loading ? "..." : String(skillsCount),
      icon: Target,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      name: "Experience Entries",
      value: loading ? "..." : String(experienceCount),
      icon: Users,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      name: "Saved Job Roles",
      value: String(savedJobsCount),
      icon: Briefcase,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
  ];

  const quickActions = [
    {
      name: "Build Resume",
      description: "Create, save, and export your resume as PDF",
      icon: FileText,
      href: "/resume-builder",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      name: "Job Matcher",
      description: "Match your skills against target roles or custom JDs",
      icon: Briefcase,
      href: "/job-matches",
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      name: "SkillSwap",
      description: "List skills you teach and skills you want to learn",
      icon: Users,
      href: "/skillswap",
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      name: "Your Profile",
      description: "Update your account name and career preferences",
      icon: Sparkles,
      href: "/profile",
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {displayName}
          </h1>
          <p className="text-lg text-gray-600">
            {user?.email ? `Signed in as ${user.email}` : "Manage your resume, skills, and job readiness."}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="card p-6"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </motion.div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <Link
                      key={action.name}
                      to={action.href}
                      className="p-4 rounded-xl border border-gray-200 hover:border-blue-500 hover:shadow-md transition-all flex items-start space-x-4 bg-white"
                    >
                      <div className={`p-3 rounded-lg ${action.bgColor}`}>
                        <Icon className={`h-5 w-5 ${action.color}`} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 flex items-center justify-between">
                          {action.name}
                          <ArrowRight className="h-4 w-4 text-gray-400" />
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">{action.description}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="card p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <Clock className="h-5 w-5 mr-2 text-blue-600" />
                Resume Status
              </h2>
              {resume?.updatedAt ? (
                <p className="text-sm text-gray-700">
                  Last saved on{" "}
                  <span className="font-medium">
                    {new Date(resume.updatedAt).toLocaleString()}
                  </span>
                  {resume?.personal?.name ? ` for ${resume.personal.name}` : ""}.
                </p>
              ) : (
                <div className="text-sm text-gray-600">
                  No saved resume found yet.{" "}
                  <Link to="/resume-builder" className="text-blue-600 font-medium hover:underline">
                    Create your resume now
                  </Link>
                  .
                </div>
              )}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <Sparkles className="h-5 w-5 mr-2 text-purple-600" />
              Resume Recommendations
            </h2>
            <div className="space-y-3">
              {analysis.suggestions.map((item, idx) => (
                <div key={idx} className="p-3 bg-purple-50 border border-purple-100 rounded-xl text-sm text-gray-800">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
