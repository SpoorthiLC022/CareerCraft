// src/pages/ResumeBuilder.jsx
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Save,
  Download,
  Sparkles,
  Eye,
  Plus,
  Trash2,
  X
} from 'lucide-react';
import toast from 'react-hot-toast';
import { loadUserResume, saveUserResume, analyzeResumeLocal } from '../utils/resumeStorage';
import { exportResumePDF } from '../utils/exportPDF';

const ResumeBuilder = ({ user }) => {
  const [selectedTemplate, setSelectedTemplate] = useState('modern');
  const [activeSection, setActiveSection] = useState('personal');
  const [skillInput, setSkillInput] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [saving, setSaving] = useState(false);
  const [resumeData, setResumeData] = useState({
    personal: {
      name: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      portfolio: ''
    },
    summary: '',
    experience: [],
    education: [],
    skills: [],
    projects: []
  });

  useEffect(() => {
    loadUserResume(user?.uid).then((loaded) => {
      if (loaded) {
        setResumeData({
          personal: loaded.personal || { name: '', email: user?.email || '', phone: '', location: '', linkedin: '', portfolio: '' },
          summary: loaded.summary || '',
          experience: Array.isArray(loaded.experience) ? loaded.experience : [],
          education: Array.isArray(loaded.education) ? loaded.education : [],
          skills: Array.isArray(loaded.skills) ? loaded.skills : [],
          projects: Array.isArray(loaded.projects) ? loaded.projects : [],
        });
        if (loaded.selectedTemplate) setSelectedTemplate(loaded.selectedTemplate);
      }
    });
  }, [user?.uid, user?.email]);

  const addExperience = () => {
    setResumeData(prev => ({
      ...prev,
      experience: [...prev.experience, {
        id: Date.now(),
        company: '',
        position: '',
        startDate: '',
        endDate: '',
        current: false,
        description: ''
      }]
    }));
  };

  const updateExperience = (id, field, value) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.map(exp => 
        exp.id === id ? { ...exp, [field]: value } : exp
      )
    }));
  };

  const removeExperience = (id) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.filter(exp => exp.id !== id)
    }));
  };

  const addEducation = () => {
    setResumeData((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        { id: Date.now(), institution: '', degree: '', field: '', year: '', gpa: '' },
      ],
    }));
  };

  const updateEducation = (id, field, value) => {
    setResumeData((prev) => ({
      ...prev,
      education: prev.education.map((edu) => (edu.id === id ? { ...edu, [field]: value } : edu)),
    }));
  };

  const removeEducation = (id) => {
    setResumeData((prev) => ({
      ...prev,
      education: prev.education.filter((edu) => edu.id !== id),
    }));
  };

  const addProject = () => {
    setResumeData((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        { id: Date.now(), title: '', techStack: '', link: '', description: '' },
      ],
    }));
  };

  const updateProject = (id, field, value) => {
    setResumeData((prev) => ({
      ...prev,
      projects: prev.projects.map((proj) => (proj.id === id ? { ...proj, [field]: value } : proj)),
    }));
  };

  const removeProject = (id) => {
    setResumeData((prev) => ({
      ...prev,
      projects: prev.projects.filter((proj) => proj.id !== id),
    }));
  };

  const addSkill = () => {
    const items = skillInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && !resumeData.skills.includes(s));
    if (items.length === 0) return;
    setResumeData((prev) => ({ ...prev, skills: [...prev.skills, ...items] }));
    setSkillInput('');
  };

  const removeSkill = (skill) => {
    setResumeData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const handleAnalyzeResume = async () => {
    const localResult = analyzeResumeLocal(resumeData);
    setAnalysisResult(localResult);
    toast.success(`Resume Score: ${localResult.score}%`);
  };

  const handleSaveResume = async () => {
    setSaving(true);
    try {
      const { savedToFirestore } = await saveUserResume(user?.uid, {
        ...resumeData,
        selectedTemplate,
      });
      toast.success(savedToFirestore ? 'Resume saved to cloud & browser!' : 'Resume saved locally!');
    } catch (err) {
      toast.error(err.message || 'Failed to save resume');
    } finally {
      setSaving(false);
    }
  };

  const handleExportPDF = () => {
    const nameSlug = (resumeData.personal.name || 'CareerCraft').replace(/\s+/g, '_');
    exportResumePDF('resume-pdf-preview', `${nameSlug}_Resume.pdf`);
    toast.success('Generating PDF download...');
  };

  const sections = [
    { id: 'personal', name: 'Personal Info', icon: '👤' },
    { id: 'summary', name: 'Summary', icon: '📝' },
    { id: 'experience', name: 'Experience', icon: '💼' },
    { id: 'education', name: 'Education', icon: '🎓' },
    { id: 'skills', name: 'Skills', icon: '🛠️' },
    { id: 'projects', name: 'Projects', icon: '🚀' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Resume Builder</h1>
              <p className="text-gray-600">Create a professional resume that stands out</p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleAnalyzeResume}
                className="btn-secondary flex items-center"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                AI Analyze
              </button>
              <button
                onClick={handleSaveResume}
                className="btn-secondary flex items-center"
              >
                <Save className="h-4 w-4 mr-2" />
                Save
              </button>
              <button
                onClick={handleExportPDF}
                className="btn-primary flex items-center"
              >
                <Download className="h-4 w-4 mr-2" />
                Export PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Resume Sections
              </h3>
              <div className="space-y-2">
                {sections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center px-3 py-2 rounded-lg text-left transition-all duration-200 ${
                      activeSection === section.id
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <span className="text-lg mr-3">{section.icon}</span>
                    {section.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Template Selection */}
            <div className="card p-6 mt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Template
              </h3>
              <div className="space-y-3">
                {['modern', 'executive', 'creative', 'minimal'].map((template) => (
                  <button
                    key={template}
                    onClick={() => setSelectedTemplate(template)}
                    className={`w-full text-left p-3 rounded-lg border transition-all duration-200 ${
                      selectedTemplate === template
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="capitalize font-medium">{template}</span>
                      <Eye className="h-4 w-4 text-gray-400" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {activeSection === 'personal' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card p-6"
              >
                <h3 className="text-xl font-semibold text-gray-900 mb-6">
                  Personal Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      className="input-field"
                      value={resumeData.personal.name}
                      onChange={(e) => setResumeData(prev => ({
                        ...prev,
                        personal: { ...prev.personal, name: e.target.value }
                      }))}
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      className="input-field"
                      value={resumeData.personal.email}
                      onChange={(e) => setResumeData(prev => ({
                        ...prev,
                        personal: { ...prev.personal, email: e.target.value }
                      }))}
                      placeholder="john@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone
                    </label>
                    <input
                      type="tel"
                      className="input-field"
                      value={resumeData.personal.phone}
                      onChange={(e) => setResumeData(prev => ({
                        ...prev,
                        personal: { ...prev.personal, phone: e.target.value }
                      }))}
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location
                    </label>
                    <input
                      type="text"
                      className="input-field"
                      value={resumeData.personal.location}
                      onChange={(e) => setResumeData(prev => ({
                        ...prev,
                        personal: { ...prev.personal, location: e.target.value }
                      }))}
                      placeholder="City, Country"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {activeSection === 'experience' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card p-6"
              >
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-semibold text-gray-900">
                    Work Experience
                  </h3>
                  <button
                    onClick={addExperience}
                    className="btn-primary flex items-center"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Experience
                  </button>
                </div>

                <div className="space-y-6">
                  {resumeData.experience.map((exp, index) => (
                    <div key={exp.id} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex justify-between items-start mb-4">
                        <h4 className="text-lg font-medium text-gray-900">
                          Experience #{index + 1}
                        </h4>
                        <button
                          onClick={() => removeExperience(exp.id)}
                          className="text-red-600 hover:text-red-700 p-1 rounded"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Company *
                          </label>
                          <input
                            type="text"
                            className="input-field"
                            value={exp.company}
                            onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                            placeholder="Google"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Position *
                          </label>
                          <input
                            type="text"
                            className="input-field"
                            value={exp.position}
                            onChange={(e) => updateExperience(exp.id, 'position', e.target.value)}
                            placeholder="Senior Software Engineer"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Start Date
                          </label>
                          <input
                            type="month"
                            className="input-field"
                            value={exp.startDate}
                            onChange={(e) => updateExperience(exp.id, 'startDate', e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            End Date
                          </label>
                          <input
                            type="month"
                            className="input-field"
                            value={exp.endDate}
                            onChange={(e) => updateExperience(exp.id, 'endDate', e.target.value)}
                            disabled={exp.current}
                          />
                          <label className="flex items-center mt-2">
                            <input
                              type="checkbox"
                              checked={exp.current}
                              onChange={(e) => updateExperience(exp.id, 'current', e.target.checked)}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="ml-2 text-sm text-gray-600">Currently working here</span>
                          </label>
                        </div>
                      </div>

                      <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Description
                        </label>
                        <textarea
                          rows={4}
                          className="input-field"
                          value={exp.description}
                          onChange={(e) => updateExperience(exp.id, 'description', e.target.value)}
                          placeholder="Describe your responsibilities and achievements..."
                        />
                      </div>
                    </div>
                  ))}

                  {resumeData.experience.length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
                      <div className="text-gray-400 mb-4">
                        <Plus className="h-12 w-12 mx-auto" />
                      </div>
                      <h4 className="text-lg font-medium text-gray-900 mb-2">
                        No experience added yet
                      </h4>
                      <p className="text-gray-600 mb-4">
                        Add your work experience to make your resume stand out
                      </p>
                      <button
                        onClick={addExperience}
                        className="btn-primary"
                      >
                        Add Your First Experience
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Summary Section */}
            {activeSection === 'summary' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Professional Summary</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Write a concise 2–4 sentence overview highlighting your core skills and career focus.
                </p>
                <textarea
                  rows={5}
                  value={resumeData.summary}
                  onChange={(e) => setResumeData((prev) => ({ ...prev, summary: e.target.value }))}
                  className="input-field"
                  placeholder="Full-stack developer with experience building React and Node.js applications..."
                />
                <p className="text-xs text-gray-500 mt-2">{resumeData.summary.length} characters</p>
              </motion.div>
            )}

            {/* Education Section */}
            {activeSection === 'education' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-semibold text-gray-900">Education</h3>
                  <button onClick={addEducation} className="btn-primary flex items-center text-sm">
                    <Plus className="h-4 w-4 mr-2" /> Add Education
                  </button>
                </div>
                <div className="space-y-6">
                  {resumeData.education.map((edu, index) => (
                    <div key={edu.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="font-medium text-gray-900">Education #{index + 1}</h4>
                        <button onClick={() => removeEducation(edu.id)} className="text-red-500 hover:text-red-700">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) => updateEducation(edu.id, 'institution', e.target.value)}
                          className="input-field"
                          placeholder="University / College"
                        />
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                          className="input-field"
                          placeholder="Degree (e.g., B.Tech / B.S.)"
                        />
                        <input
                          type="text"
                          value={edu.field}
                          onChange={(e) => updateEducation(edu.id, 'field', e.target.value)}
                          className="input-field"
                          placeholder="Field of Study"
                        />
                        <input
                          type="text"
                          value={edu.year}
                          onChange={(e) => updateEducation(edu.id, 'year', e.target.value)}
                          className="input-field"
                          placeholder="Graduation Year (e.g., 2026)"
                        />
                      </div>
                    </div>
                  ))}
                  {resumeData.education.length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-8 border-2 border-dashed rounded-lg">
                      No education entries yet. Click "Add Education" above.
                    </p>
                  )}
                </div>
              </motion.div>
            )}

            {/* Skills Section */}
            {activeSection === 'skills' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Skills</h3>
                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                    className="input-field flex-1"
                    placeholder="Add skills (comma-separated, e.g., React, Node.js, SQL)"
                  />
                  <button type="button" onClick={addSkill} className="btn-primary">
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {resumeData.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-800 text-sm font-medium border border-blue-200"
                    >
                      {skill}
                      <button type="button" onClick={() => removeSkill(skill)} className="hover:text-red-600">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                  {resumeData.skills.length === 0 && (
                    <p className="text-sm text-gray-500">No skills added yet.</p>
                  )}
                </div>
              </motion.div>
            )}

            {/* Projects Section */}
            {activeSection === 'projects' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-semibold text-gray-900">Projects</h3>
                  <button onClick={addProject} className="btn-primary flex items-center text-sm">
                    <Plus className="h-4 w-4 mr-2" /> Add Project
                  </button>
                </div>
                <div className="space-y-6">
                  {resumeData.projects.map((proj, index) => (
                    <div key={proj.id} className="border border-gray-200 rounded-lg p-4 space-y-3">
                      <div className="flex justify-between items-center">
                        <h4 className="font-medium text-gray-900">Project #{index + 1}</h4>
                        <button onClick={() => removeProject(proj.id)} className="text-red-500 hover:text-red-700">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="text"
                          value={proj.title}
                          onChange={(e) => updateProject(proj.id, 'title', e.target.value)}
                          className="input-field"
                          placeholder="Project Title"
                        />
                        <input
                          type="text"
                          value={proj.techStack}
                          onChange={(e) => updateProject(proj.id, 'techStack', e.target.value)}
                          className="input-field"
                          placeholder="Tech Stack (e.g., React, Firebase)"
                        />
                      </div>
                      <input
                        type="url"
                        value={proj.link}
                        onChange={(e) => updateProject(proj.id, 'link', e.target.value)}
                        className="input-field"
                        placeholder="GitHub or Live URL (optional)"
                      />
                      <textarea
                        rows={3}
                        value={proj.description}
                        onChange={(e) => updateProject(proj.id, 'description', e.target.value)}
                        className="input-field"
                        placeholder="Describe what you built and its impact..."
                      />
                    </div>
                  ))}
                  {resumeData.projects.length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-8 border-2 border-dashed rounded-lg">
                      No projects added yet. Click "Add Project" above.
                    </p>
                  )}
                </div>
              </motion.div>
            )}

            {/* Analysis Banner */}
            {analysisResult && (
              <div className="card p-6 mt-6 border-l-4 border-purple-500">
                <h4 className="font-bold text-gray-900 mb-2">
                  Resume Analysis Score: {analysisResult.score}%
                </h4>
                <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                  {analysisResult.suggestions.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Live Printable Resume Preview (target for Export PDF) */}
            <div className="card p-6 mt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Live Resume Preview ({selectedTemplate})
                </h3>
                <span className="text-xs text-gray-500">Used for PDF Export</span>
              </div>
              <div
                id="resume-pdf-preview"
                className={`bg-white p-8 border rounded-lg text-gray-900 space-y-5 ${
                  selectedTemplate === 'executive'
                    ? 'font-serif border-t-4 border-t-gray-800'
                    : selectedTemplate === 'creative'
                      ? 'border-t-4 border-t-purple-600'
                      : selectedTemplate === 'minimal'
                        ? 'border-gray-200'
                        : 'border-t-4 border-t-blue-600'
                }`}
              >
                <div className="border-b pb-4">
                  <h2 className="text-2xl font-bold">{resumeData.personal.name || 'Your Name'}</h2>
                  <p className="text-sm text-gray-600 mt-1">
                    {[
                      resumeData.personal.email,
                      resumeData.personal.phone,
                      resumeData.personal.location,
                      resumeData.personal.linkedin,
                      resumeData.personal.portfolio,
                    ]
                      .filter(Boolean)
                      .join(' • ') || 'Add contact details in Personal Info'}
                  </p>
                </div>

                {resumeData.summary && (
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-gray-700 mb-1">Summary</h4>
                    <p className="text-sm text-gray-800">{resumeData.summary}</p>
                  </div>
                )}

                {resumeData.experience.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-gray-700 mb-2">Experience</h4>
                    <div className="space-y-3">
                      {resumeData.experience.map((exp) => (
                        <div key={exp.id}>
                          <div className="flex justify-between text-sm font-semibold">
                            <span>{exp.position || 'Role'} — {exp.company || 'Company'}</span>
                            <span className="text-gray-500 font-normal">
                              {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                            </span>
                          </div>
                          {exp.description && <p className="text-sm text-gray-700 mt-1">{exp.description}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {resumeData.projects.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-gray-700 mb-2">Projects</h4>
                    <div className="space-y-2">
                      {resumeData.projects.map((proj) => (
                        <div key={proj.id}>
                          <p className="text-sm font-semibold">
                            {proj.title || 'Project'} {proj.techStack ? `(${proj.techStack})` : ''}
                          </p>
                          {proj.description && <p className="text-sm text-gray-700">{proj.description}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {resumeData.education.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-gray-700 mb-2">Education</h4>
                    {resumeData.education.map((edu) => (
                      <p key={edu.id} className="text-sm">
                        <span className="font-semibold">{edu.degree}</span>
                        {edu.field ? ` in ${edu.field}` : ''} — {edu.institution} {edu.year ? `(${edu.year})` : ''}
                      </p>
                    ))}
                  </div>
                )}

                {resumeData.skills.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-gray-700 mb-1">Skills</h4>
                    <p className="text-sm text-gray-800">{resumeData.skills.join(', ')}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;