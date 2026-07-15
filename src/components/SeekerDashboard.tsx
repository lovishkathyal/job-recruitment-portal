import React, { useState, useEffect } from 'react';
import {
  User, Sparkles, Search, FileText, CheckCircle2, ArrowRight, MapPin,
  DollarSign, Briefcase, TrendingUp, Send, RefreshCw, AlertCircle, Edit3,
  Sun, Moon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User as UserType, Job, Application, SeekerProfile, RecommendationResult } from '../types';

interface SeekerProps {
  user: UserType;
  onLogout: () => void;
  isDark?: boolean;
  onToggleTheme?: () => void;
}

export default function SeekerDashboard({ user, onLogout, isDark = false, onToggleTheme }: SeekerProps) {
  const [activeTab, setActiveTab] = useState<'matches' | 'search' | 'profile' | 'applications' | 'optimizer'>('matches');
  
  // Profile State
  const [profile, setProfile] = useState<SeekerProfile | null>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileTitle, setProfileTitle] = useState('');
  const [profileSkills, setProfileSkills] = useState('');
  const [profileExp, setProfileExp] = useState<'Entry' | 'Mid' | 'Senior' | 'Lead'>('Mid');
  const [profileLoc, setProfileLoc] = useState('');
  const [profileResume, setProfileResume] = useState('');
  const [profilePrefType, setProfilePrefType] = useState<'Full-time' | 'Part-time' | 'Contract' | 'Remote' | 'Any'>('Remote');
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);

  // Recommendations
  const [recommendations, setRecommendations] = useState<RecommendationResult[]>([]);
  const [recsLoading, setRecsLoading] = useState(false);
  const [selectedRecForAi, setSelectedRecForAi] = useState<number | null>(null);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<string>('');
  const [aiAnalysisLoading, setAiAnalysisLoading] = useState(false);

  // Job Search State
  const [jobs, setJobs] = useState<Job[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSkill, setFilterSkill] = useState('');
  const [jobsLoading, setJobsLoading] = useState(false);

  // Applications State
  const [applications, setApplications] = useState<Application[]>([]);
  const [appsLoading, setAppsLoading] = useState(false);

  // Application Modal state
  const [applyingJob, setApplyingJob] = useState<Job | null>(null);
  const [applicationNotes, setApplicationNotes] = useState('');
  const [isApplying, setIsApplying] = useState(false);

  // Resume Optimizer State
  const [optTargetTitle, setOptTargetTitle] = useState('');
  const [optTargetDesc, setOptTargetDesc] = useState('');
  const [optFeedback, setOptFeedback] = useState('');
  const [optLoading, setOptLoading] = useState(false);

  // Global message banner
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showBanner = (type: 'success' | 'error', message: string) => {
    setBanner({ type, message });
    setTimeout(() => setBanner(null), 5000);
  };

  // Fetch Seeker Profile
  const fetchProfile = async () => {
    setProfileLoading(true);
    try {
      const res = await fetch(`/api/profile/${user.id}`);
      const data = await res.json();
      if (res.ok && data.profile) {
        setProfile(data.profile);
        setProfileTitle(data.profile.title);
        setProfileSkills(data.profile.skills.join(', '));
        setProfileExp(data.profile.experience);
        setProfileLoc(data.profile.location);
        setProfileResume(data.profile.resumeText);
        setProfilePrefType(data.profile.preferredType);
      } else {
        // No profile exists yet, pre-fill some defaults based on user name
        const defaultProfile: SeekerProfile = {
          userId: user.id,
          title: 'Software Developer',
          location: 'Remote',
          skills: ['React', 'TypeScript', 'Node.js', 'Express', 'SQL'],
          experience: 'Mid',
          preferredType: 'Remote',
          resumeText: 'Enthusiastic software developer with 3 years of hands-on experience building reactive web interfaces with modern frontend frameworks and designing robust REST APIs.'
        };
        setProfile(defaultProfile);
        setProfileTitle(defaultProfile.title);
        setProfileSkills(defaultProfile.skills.join(', '));
        setProfileExp(defaultProfile.experience);
        setProfileLoc(defaultProfile.location);
        setProfileResume(defaultProfile.resumeText);
        setProfilePrefType(defaultProfile.preferredType);
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
    } finally {
      setProfileLoading(false);
    }
  };

  // Save/Update Seeker Profile
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          title: profileTitle,
          skills: profileSkills,
          experience: profileExp,
          location: profileLoc,
          resumeText: profileResume,
          preferredType: profilePrefType
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save profile.');

      setProfile(data.profile);
      setIsEditingProfile(false);
      showBanner('success', 'Profile and Resume successfully updated!');
      // Reload recommendations since profile attributes changed
      fetchRecommendations();
    } catch (err: any) {
      showBanner('error', err.message);
    } finally {
      setProfileSaving(false);
    }
  };

  // Fetch Recommendations
  const fetchRecommendations = async () => {
    setRecsLoading(true);
    try {
      const res = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id }),
      });
      const data = await res.json();
      if (res.ok && data.recommendations) {
        setRecommendations(data.recommendations);
      } else {
        setRecommendations([]);
      }
    } catch (err) {
      console.error('Error fetching recommendations:', err);
    } finally {
      setRecsLoading(false);
    }
  };

  // Deep AI semantic analysis on a recommendation
  const handleDeepAiAnalysis = async (jobId: number) => {
    setSelectedRecForAi(jobId);
    setAiAnalysisResult('');
    setAiAnalysisLoading(true);
    try {
      const res = await fetch('/api/ai/analyze-fit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, jobId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Deep analysis failed.');

      setAiAnalysisResult(data.aiAnalysis);
    } catch (err: any) {
      setAiAnalysisResult(`Failed to load AI Analysis: ${err.message}`);
    } finally {
      setAiAnalysisLoading(false);
    }
  };

  // Fetch all Jobs for Search Tab
  const fetchJobs = async () => {
    setJobsLoading(true);
    try {
      const res = await fetch('/api/jobs');
      const data = await res.json();
      if (res.ok && data.jobs) {
        setJobs(data.jobs);
      }
    } catch (err) {
      console.error('Error loading jobs:', err);
    } finally {
      setJobsLoading(false);
    }
  };

  // Fetch Active Applications
  const fetchApplications = async () => {
    setAppsLoading(true);
    try {
      const res = await fetch(`/api/applications?role=seeker&userId=${user.id}`);
      const data = await res.json();
      if (res.ok && data.applications) {
        setApplications(data.applications);
      }
    } catch (err) {
      console.error('Error loading applications:', err);
    } finally {
      setAppsLoading(false);
    }
  };

  // Handle Application Submit
  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingJob) return;

    setIsApplying(true);
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId: applyingJob.id,
          seekerId: user.id,
          notes: applicationNotes
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit application.');

      showBanner('success', `Applied successfully to ${applyingJob.title} at ${applyingJob.company}!`);
      setApplyingJob(null);
      setApplicationNotes('');
      // Refresh applications list
      fetchApplications();
    } catch (err: any) {
      showBanner('error', err.message);
    } finally {
      setIsApplying(false);
    }
  };

  // Improve Resume via AI
  const handleOptimizeResume = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!optTargetTitle || !optTargetDesc) {
      showBanner('error', 'Target job title and description are required.');
      return;
    }

    setOptLoading(true);
    setOptFeedback('');
    try {
      const res = await fetch('/api/ai/improve-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          targetJobTitle: optTargetTitle,
          targetJobDesc: optTargetDesc
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI optimizer failed.');

      setOptFeedback(data.feedback);
    } catch (err: any) {
      showBanner('error', err.message);
    } finally {
      setOptLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchProfile();
    fetchRecommendations();
    fetchJobs();
    fetchApplications();
  }, []);

  // Filtered jobs list
  const filteredJobs = jobs.filter(job => {
    const query = searchQuery.toLowerCase();
    const matchesQuery = job.title.toLowerCase().includes(query) ||
                         job.company.toLowerCase().includes(query) ||
                         job.description.toLowerCase().includes(query);
                         
    const matchesSkill = filterSkill === '' || 
                         job.skills.some(s => s.toLowerCase().includes(filterSkill.toLowerCase()));

    return matchesQuery && matchesSkill;
  });

  return (
    <div id="seeker-dashboard" className="min-h-screen bg-transparent flex flex-col font-sans">
      {/* Banner message */}
      {banner && (
        <div id="status-banner" className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg border text-sm max-w-sm flex gap-3 items-center animate-slideIn ${
          banner.type === 'success' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
            : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}>
          <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
          <span>{banner.message}</span>
        </div>
      )}

      {/* Header */}
      <header className="bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-150 dark:border-slate-800 sticky top-0 z-40 shadow-sm transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 bg-indigo-600 dark:bg-indigo-500 rounded-xl flex items-center justify-center text-white font-extrabold text-lg shadow-sm">
              🎯
            </div>
            <div>
              <span className="font-bold text-slate-900 dark:text-white text-lg tracking-tight font-display">AI Talent Engine</span>
              <span className="ml-2 text-[10px] bg-indigo-50 text-indigo-700 dark:bg-indigo-950/65 dark:text-cyan-400 py-0.5 px-2 rounded-full font-bold uppercase tracking-wider">Candidate Portal</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {onToggleTheme && (
              <button
                onClick={onToggleTheme}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-all cursor-pointer shadow-sm border border-slate-200/20 dark:border-slate-700/20"
                title="Toggle Light/Dark Theme"
              >
                {isDark ? <Sun className="h-4.5 w-4.5 text-amber-400 animate-pulse" /> : <Moon className="h-4.5 w-4.5 text-indigo-600" />}
              </button>
            )}
            <div className="text-right hidden md:block">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{user.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{profile ? profile.title : 'Candidate'}</p>
            </div>
            <button
              id="logout-btn"
              onClick={onLogout}
              className="text-xs font-semibold px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl cursor-pointer transition-colors text-slate-600 dark:text-slate-300"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow flex flex-col md:flex-row gap-8 w-full">
        {/* Sidebar Nav */}
        <nav className="w-full md:w-64 flex flex-row md:flex-col gap-1 overflow-x-auto pb-4 md:pb-0 md:border-r border-slate-200 pr-0 md:pr-6 h-fit shrink-0">
          <button
            id="tab-matches"
            onClick={() => setActiveTab('matches')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all text-left whitespace-nowrap cursor-pointer ${
              activeTab === 'matches'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="h-4 w-4" /> AI Recommendations
          </button>
          <button
            id="tab-search"
            onClick={() => setActiveTab('search')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all text-left whitespace-nowrap cursor-pointer ${
              activeTab === 'search'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Search className="h-4 w-4" /> Search All Jobs
          </button>
          <button
            id="tab-profile"
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all text-left whitespace-nowrap cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <User className="h-4 w-4" /> My Profile & Resume
          </button>
          <button
            id="tab-applications"
            onClick={() => {
              setActiveTab('applications');
              fetchApplications();
            }}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all text-left whitespace-nowrap cursor-pointer ${
              activeTab === 'applications'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" /> My Applications
          </button>
          <button
            id="tab-optimizer"
            onClick={() => setActiveTab('optimizer')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all text-left whitespace-nowrap cursor-pointer ${
              activeTab === 'optimizer'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="h-4 w-4" /> AI Resume Coach
          </button>
        </nav>

        {/* Tab Contents */}
        <main className="flex-grow min-w-0 bg-white/90 dark:bg-slate-900/70 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-150 dark:border-slate-800/80 transition-all duration-300">
          
          {/* ==================== 1. AI RECOMMENDATIONS TAB ==================== */}
          {activeTab === 'matches' && (
            <div id="tab-matches-content" className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="h-6 w-6 text-indigo-600 animate-pulse" /> Personalized AI Job Matches
                  </h1>
                  <p className="text-sm text-slate-500">Jobs ranked by our instant scoring engine based on your profile skills, experience, and target location.</p>
                </div>
                <button
                  id="refresh-recs-btn"
                  onClick={fetchRecommendations}
                  disabled={recsLoading}
                  className="flex items-center gap-2 text-xs font-semibold px-3 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer text-slate-600 transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`h-3 w-3 ${recsLoading ? 'animate-spin' : ''}`} /> Recalculate
                </button>
              </div>

              {!profile && !profileLoading && (
                <div id="no-profile-warning" className="p-6 bg-indigo-50 border border-indigo-150 rounded-2xl flex flex-col items-center text-center space-y-4">
                  <AlertCircle className="h-10 w-10 text-indigo-500" />
                  <div>
                    <h3 className="font-bold text-slate-900">Create your Profile first!</h3>
                    <p className="text-sm text-slate-600 max-w-md">Our matching system calculates compatibility based on your technical skills, experience level, and preferred location.</p>
                  </div>
                  <button
                    id="goto-profile-btn"
                    onClick={() => setActiveTab('profile')}
                    className="px-5 py-2.5 bg-indigo-600 text-white font-semibold text-sm rounded-xl hover:bg-indigo-500 transition-colors cursor-pointer shadow-sm"
                  >
                    Build My Profile & Resume
                  </button>
                </div>
              )}

              {recsLoading ? (
                <div id="recs-loading" className="flex flex-col items-center justify-center py-12 space-y-3">
                  <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" />
                  <p className="text-sm text-slate-500">Matching your credentials against listings...</p>
                </div>
              ) : recommendations.length === 0 && profile ? (
                <div id="no-recs-found" className="text-center py-12 text-slate-500">
                  <Briefcase className="h-12 w-12 mx-auto text-slate-300 mb-3" />
                  <p className="font-semibold text-slate-800">No matching jobs available right now.</p>
                  <p className="text-xs max-w-sm mx-auto mt-1 text-slate-500">Wait for employers to post more jobs, or update your profile skills to match more criteria!</p>
                </div>
              ) : (
                <motion.div 
                  id="recs-list" 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ staggerChildren: 0.1 }}
                  className="space-y-4"
                >
                  {recommendations.map(({ jobId, job, score, reasons }) => (
                    <motion.div
                      key={jobId}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ y: -4, scale: 1.005 }}
                      transition={{ type: "spring", stiffness: 100, damping: 15 }}
                      className="p-5 border border-slate-200 dark:border-slate-800 rounded-2xl hover:border-indigo-200 dark:hover:border-indigo-900/60 hover:shadow-lg transition-all bg-white dark:bg-slate-900/40 relative flex flex-col md:flex-row md:items-start justify-between gap-4 shadow-sm"
                    >
                      {/* Left: Job Header info */}
                      <div className="space-y-3 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200/50 dark:border-slate-700/50">
                            {job.company}
                          </span>
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            score >= 80 ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300' :
                            score >= 60 ? 'bg-indigo-100 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-300' :
                            'bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                          }`}>
                            Match: {score}%
                          </span>
                        </div>
                        
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white font-display">{job.title}</h2>
                        
                        <div className="flex flex-wrap text-xs text-slate-500 dark:text-slate-400 gap-y-1 gap-x-4">
                          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {job.location} ({job.type})</span>
                          <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" /> {job.salary}</span>
                          <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3" /> Req Exp: {job.experience}</span>
                        </div>

                        <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">{job.description}</p>

                        {/* Skills */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {job.skills.map((skill, i) => (
                            <span key={i} className="text-xs bg-slate-50 dark:bg-slate-950/50 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 py-0.5 px-2 rounded-md">
                              {skill}
                            </span>
                          ))}
                        </div>

                        {/* Lexical Matching Reasons */}
                        <div className="mt-3 bg-slate-50 dark:bg-slate-950/40 rounded-xl p-3 border border-slate-100 dark:border-slate-800/80">
                          <p className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1">
                            📊 Matching Factors:
                          </p>
                          <ul className="list-disc pl-4 space-y-1">
                            {reasons.map((r, i) => (
                              <li key={i} className="text-xs text-slate-600 dark:text-slate-300">{r}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex md:flex-col items-stretch gap-2 shrink-0 justify-end pt-2 md:pt-0">
                        <button
                          id={`deep-ai-btn-${jobId}`}
                          onClick={() => handleDeepAiAnalysis(jobId)}
                          className="px-4 py-2 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900 border border-indigo-100 dark:border-indigo-900/60 font-semibold text-xs rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Sparkles className="h-3 w-3" /> Deep AI Fit
                        </button>
                        <button
                          id={`apply-btn-${jobId}`}
                          onClick={() => setApplyingJob(job)}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1 shadow-md shadow-indigo-600/10"
                        >
                          Apply Now <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}

              {/* AI Analysis Floating Card / Modal Section */}
              {selectedRecForAi && (
                <div id="ai-analysis-modal" className="border-t-2 border-indigo-500 pt-6 mt-8 bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-indigo-600 animate-bounce" /> 
                      Gemini Recruiter Assessment: <span className="text-indigo-600">
                        {recommendations.find(r => r.jobId === selectedRecForAi)?.job.title}
                      </span>
                    </h3>
                    <button
                      id="close-analysis-btn"
                      onClick={() => setSelectedRecForAi(null)}
                      className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer font-medium"
                    >
                      Dismiss Analysis
                    </button>
                  </div>

                  {aiAnalysisLoading ? (
                    <div className="flex flex-col items-center justify-center py-8 space-y-2">
                      <RefreshCw className="h-6 w-6 text-indigo-600 animate-spin" />
                      <p className="text-xs text-slate-500">Gemini is synthesizing custom resume gap alignment and interview feedback...</p>
                    </div>
                  ) : (
                    <div className="prose prose-sm text-slate-700 max-w-none whitespace-pre-wrap leading-relaxed text-sm">
                      {aiAnalysisResult}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ==================== 2. SEARCH ALL JOBS TAB ==================== */}
          {activeTab === 'search' && (
            <div id="tab-search-content" className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Explore Available Positions</h1>
                <p className="text-sm text-slate-500">Browse and search the entire global job pool across all tech roles and categories.</p>
              </div>

              {/* Filters Box */}
              <div className="flex flex-col sm:flex-row gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="relative flex-grow">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Search className="h-4 w-4" />
                  </span>
                  <input
                    id="job-keyword-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by role title, description, or company..."
                    className="block w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-slate-900 placeholder-slate-400 sm:text-sm focus:border-indigo-500 focus:outline-none bg-white"
                  />
                </div>
                <div className="w-full sm:w-60">
                  <input
                    id="job-skill-search"
                    type="text"
                    value={filterSkill}
                    onChange={(e) => setFilterSkill(e.target.value)}
                    placeholder="Filter by skill tag..."
                    className="block w-full rounded-lg border border-slate-300 py-2.5 px-3 text-slate-900 placeholder-slate-400 sm:text-sm focus:border-indigo-500 focus:outline-none bg-white"
                  />
                </div>
              </div>

              {jobsLoading ? (
                <div className="text-center py-12">
                  <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin mx-auto mb-2" />
                  <p className="text-sm text-slate-500">Loading job directory...</p>
                </div>
              ) : filteredJobs.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <p className="font-semibold text-slate-800">No jobs match your active filters.</p>
                  <p className="text-xs text-slate-400">Try adjusting your keyword terms or filtering tags.</p>
                </div>
              ) : (
                <div id="filtered-jobs-list" className="space-y-4">
                  {filteredJobs.map((job) => (
                    <div
                      key={job.id}
                      className="p-5 border border-slate-200 rounded-2xl hover:border-slate-300 transition-all bg-white flex flex-col md:flex-row justify-between items-start gap-4"
                    >
                      <div className="space-y-2 max-w-2xl">
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-800">
                          {job.company}
                        </span>
                        <h2 className="text-lg font-bold text-slate-900">{job.title}</h2>
                        
                        <div className="flex flex-wrap text-xs text-slate-500 gap-y-1 gap-x-4">
                          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {job.location} ({job.type})</span>
                          <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" /> {job.salary}</span>
                          <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3" /> Req Exp: {job.experience}</span>
                        </div>

                        <p className="text-sm text-slate-600">{job.description}</p>
                        
                        <div className="flex flex-wrap gap-1 pt-1">
                          {job.skills.map((skill, i) => (
                            <span key={i} className="text-xs bg-slate-50 text-slate-600 border border-slate-200 py-0.5 px-2 rounded-md">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <button
                        id={`apply-search-btn-${job.id}`}
                        onClick={() => setApplyingJob(job)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl cursor-pointer transition-colors shrink-0"
                      >
                        Apply Now
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== 3. PROFILE & RESUME TAB ==================== */}
          {activeTab === 'profile' && (
            <div id="tab-profile-content" className="space-y-6">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">Professional Candidate Profile</h1>
                  <p className="text-sm text-slate-500">Provide your expertise background, core tools, experience level, and paste your bio or resume details.</p>
                </div>
                {!isEditingProfile && (
                  <button
                    id="edit-profile-btn"
                    onClick={() => setIsEditingProfile(true)}
                    className="flex items-center gap-1.5 text-xs font-bold px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-100 rounded-xl cursor-pointer transition-all"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit Profile
                  </button>
                )}
              </div>

              {profileLoading ? (
                <div className="text-center py-12">
                  <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin mx-auto mb-2" />
                  <p className="text-sm text-slate-500">Retrieving resume records...</p>
                </div>
              ) : !isEditingProfile ? (
                /* Profile View Mode */
                <div className="space-y-6">
                  {profile ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="md:col-span-2 space-y-4">
                        <div>
                          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Target Role / Title</label>
                          <p className="text-lg font-bold text-slate-900">{profile.title}</p>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Key Technical Skills</label>
                          <div className="flex flex-wrap gap-1.5">
                            {profile.skills.map((s, i) => (
                              <span key={i} className="text-sm bg-indigo-50 text-indigo-700 font-semibold border border-indigo-100 py-1 px-3 rounded-lg">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Raw Resume Bio & Professional Background</label>
                          <div className="mt-1 bg-slate-50 rounded-xl p-4 border border-slate-200 text-sm text-slate-700 whitespace-pre-wrap font-mono leading-relaxed max-h-96 overflow-y-auto">
                            {profile.resumeText}
                          </div>
                        </div>
                      </div>

                      <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-4 h-fit">
                        <h3 className="font-bold text-slate-900">Matching Metadata</h3>
                        
                        <div>
                          <label className="text-xs font-semibold text-slate-400 uppercase block">Experience Level</label>
                          <p className="text-sm font-semibold text-slate-800">{profile.experience} Professional</p>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-slate-400 uppercase block">Current Location</label>
                          <p className="text-sm font-semibold text-slate-800">{profile.location}</p>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-slate-400 uppercase block">Preferred Job Type</label>
                          <span className="inline-block mt-1 text-xs font-bold px-2.5 py-1 bg-slate-200 text-slate-800 rounded-full">
                            {profile.preferredType}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12 text-slate-500">
                      <p className="font-semibold text-slate-800">You haven't setup your candidate profile yet!</p>
                      <p className="text-xs mt-1">Setup your profile skills to get optimized recommendations instantly.</p>
                      <button
                        id="setup-profile-prompt-btn"
                        onClick={() => setIsEditingProfile(true)}
                        className="mt-4 px-5 py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-xl cursor-pointer"
                      >
                        Create My Profile Now
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* Profile Edit Mode Form */
                <form onSubmit={handleSaveProfile} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-semibold text-slate-700 block mb-1">Target Professional Title</label>
                      <input
                        id="profile-title-input"
                        type="text"
                        required
                        value={profileTitle}
                        onChange={(e) => setProfileTitle(e.target.value)}
                        placeholder="e.g. Software Engineer, Backend Architect"
                        className="block w-full rounded-xl border border-slate-300 p-3 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none text-sm"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-slate-700 block mb-1">Current Base Location</label>
                      <input
                        id="profile-location-input"
                        type="text"
                        required
                        value={profileLoc}
                        onChange={(e) => setProfileLoc(e.target.value)}
                        placeholder="e.g. Remote, San Francisco, CA"
                        className="block w-full rounded-xl border border-slate-300 p-3 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none text-sm"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-slate-700 block mb-1">Key Technical Skills (comma separated)</label>
                      <input
                        id="profile-skills-input"
                        type="text"
                        required
                        value={profileSkills}
                        onChange={(e) => setProfileSkills(e.target.value)}
                        placeholder="React, TypeScript, Node.js, REST APIs"
                        className="block w-full rounded-xl border border-slate-300 p-3 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-sm font-semibold text-slate-700 block mb-1">Experience Level</label>
                        <select
                          id="profile-exp-select"
                          value={profileExp}
                          onChange={(e: any) => setProfileExp(e.target.value)}
                          className="block w-full rounded-xl border border-slate-300 p-3 text-slate-900 text-sm focus:border-indigo-500 focus:outline-none bg-white"
                        >
                          <option value="Entry">Entry</option>
                          <option value="Mid">Mid</option>
                          <option value="Senior">Senior</option>
                          <option value="Lead">Lead</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-sm font-semibold text-slate-700 block mb-1">Preferred Job Type</label>
                        <select
                          id="profile-type-select"
                          value={profilePrefType}
                          onChange={(e: any) => setProfilePrefType(e.target.value)}
                          className="block w-full rounded-xl border border-slate-300 p-3 text-slate-900 text-sm focus:border-indigo-500 focus:outline-none bg-white"
                        >
                          <option value="Full-time">Full-time</option>
                          <option value="Part-time">Part-time</option>
                          <option value="Contract">Contract</option>
                          <option value="Remote">Remote</option>
                          <option value="Any">Any</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-700 block mb-1">Raw Resume Biography / Detail Text</label>
                    <textarea
                      id="profile-resume-textarea"
                      required
                      value={profileResume}
                      onChange={(e) => setProfileResume(e.target.value)}
                      rows={6}
                      placeholder="Paste your professional experience bullet points, career summaries, achievements, and educational degrees here..."
                      className="block w-full rounded-xl border border-slate-300 p-3 text-slate-900 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex gap-3 justify-end">
                    <button
                      id="cancel-profile-edit-btn"
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 font-semibold text-sm rounded-xl cursor-pointer text-slate-600"
                    >
                      Cancel
                    </button>
                    <button
                      id="save-profile-submit-btn"
                      type="submit"
                      disabled={profileSaving}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl cursor-pointer shadow-md disabled:opacity-50"
                    >
                      {profileSaving ? 'Saving Changes...' : 'Save Profile Records'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* ==================== 4. MY APPLICATIONS TAB ==================== */}
          {activeTab === 'applications' && (
            <div id="tab-applications-content" className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">My Job Applications</h1>
                <p className="text-sm text-slate-500">Track and monitor your submission progress with recruitment timelines and feedback notes.</p>
              </div>

              {appsLoading ? (
                <div className="text-center py-12">
                  <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin mx-auto mb-2" />
                  <p className="text-sm text-slate-500">Checking submission status...</p>
                </div>
              ) : applications.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <CheckCircle2 className="h-12 w-12 mx-auto text-slate-300 mb-3" />
                  <p className="font-semibold text-slate-800">You haven't applied for any jobs yet.</p>
                  <p className="text-xs mt-1">Explore matching roles and click "Apply" to start your journey.</p>
                </div>
              ) : (
                <div id="my-apps-list" className="space-y-6">
                  {applications.map((app) => (
                    <div
                      key={app.id}
                      className="p-5 border border-slate-200 rounded-2xl bg-white space-y-4"
                    >
                      <div className="flex flex-wrap justify-between items-start gap-2">
                        <div>
                          <h2 className="text-lg font-bold text-slate-900">{app.jobTitle}</h2>
                          <p className="text-xs text-slate-500">Applied to <strong className="text-slate-700">{app.company}</strong> on {new Date(app.appliedAt).toLocaleDateString()}</p>
                        </div>
                        <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                          app.status === 'Accepted' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                          app.status === 'Rejected' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                          app.status === 'Interviewing' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                          app.status === 'Reviewing' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                          'bg-slate-100 text-slate-800 border border-slate-200'
                        }`}>
                          {app.status}
                        </span>
                      </div>

                      {app.notes && (
                        <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-600 border border-slate-100 font-mono">
                          <strong className="text-slate-800 block text-[10px] uppercase tracking-wider mb-0.5">Your Submission Note:</strong>
                          "{app.notes}"
                        </div>
                      )}

                      {/* Visual Progress Timeline */}
                      <div className="pt-2">
                        <div className="relative flex items-center justify-between w-full">
                          {/* Progress Line */}
                          <div className="absolute left-0 right-0 h-1 bg-slate-100 -z-10 top-1/2 -translate-y-1/2"></div>
                          
                          {/* Applied Stage */}
                          <div className="flex flex-col items-center">
                            <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                              ['Applied', 'Reviewing', 'Interviewing', 'Accepted'].includes(app.status)
                                ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-400'
                            }`}>✓</div>
                            <span className="text-[10px] font-semibold text-slate-500 mt-1">Applied</span>
                          </div>

                          {/* Reviewing Stage */}
                          <div className="flex flex-col items-center">
                            <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                              ['Reviewing', 'Interviewing', 'Accepted'].includes(app.status)
                                ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-400'
                            }`}>✓</div>
                            <span className="text-[10px] font-semibold text-slate-500 mt-1">Reviewing</span>
                          </div>

                          {/* Interviewing Stage */}
                          <div className="flex flex-col items-center">
                            <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                              ['Interviewing', 'Accepted'].includes(app.status)
                                ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-400'
                            }`}>✓</div>
                            <span className="text-[10px] font-semibold text-slate-500 mt-1">Interview</span>
                          </div>

                          {/* Outcome Stage */}
                          <div className="flex flex-col items-center">
                            <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                              app.status === 'Accepted' ? 'bg-emerald-600 text-white' :
                              app.status === 'Rejected' ? 'bg-rose-600 text-white' :
                              'bg-slate-200 text-slate-400'
                            }`}>{app.status === 'Rejected' ? '✗' : '✓'}</div>
                            <span className="text-[10px] font-semibold text-slate-500 mt-1">Outcome</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== 5. AI RESUME COACH / OPTIMIZER TAB ==================== */}
          {activeTab === 'optimizer' && (
            <div id="tab-optimizer-content" className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="h-6 w-6 text-indigo-600" /> AI Resume Optimizer Coach
                </h1>
                <p className="text-sm text-slate-500 font-medium">Have a target job description outside of our platform? Paste it below, and Gemini will analyze your active profile to craft tailored bullets, extract missing keywords, and suggest strategic enhancements.</p>
              </div>

              {!profile && (
                <div className="p-4 bg-indigo-50 border border-indigo-200 text-sm text-indigo-700 rounded-xl">
                  Please update your profile first with experience details to use the AI Coach.
                </div>
              )}

              {profile && (
                <form onSubmit={handleOptimizeResume} className="space-y-4">
                  <div>
                    <label className="text-sm font-semibold text-slate-700 block mb-1">Target Job Title</label>
                    <input
                      id="opt-title-input"
                      type="text"
                      required
                      value={optTargetTitle}
                      onChange={(e) => setOptTargetTitle(e.target.value)}
                      placeholder="e.g. Lead React Architect, Technical Specialist"
                      className="block w-full rounded-xl border border-slate-300 p-3 text-slate-900 focus:border-indigo-500 focus:outline-none text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-700 block mb-1">Paste Job Description Requirements</label>
                    <textarea
                      id="opt-desc-textarea"
                      required
                      rows={5}
                      value={optTargetDesc}
                      onChange={(e) => setOptTargetDesc(e.target.value)}
                      placeholder="Paste the target job description details, qualifications, and core tech stacks here..."
                      className="block w-full rounded-xl border border-slate-300 p-3 text-slate-900 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  </div>

                  <button
                    id="submit-optimizer-btn"
                    type="submit"
                    disabled={optLoading}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl cursor-pointer shadow-md disabled:opacity-50"
                  >
                    {optLoading ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" /> Tailoring resume experience with Gemini...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" /> Run AI Resume Optimization Coach
                      </>
                    )}
                  </button>
                </form>
              )}

              {optFeedback && (
                <div id="optimizer-feedback" className="border-t border-slate-200 pt-8 mt-8 space-y-6 animate-slideIn">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 p-5 rounded-2xl">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-md">
                        <Sparkles className="h-5 w-5 animate-pulse" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 tracking-tight font-display">Gemini Resume Coach Report</h3>
                        <p className="text-xs text-slate-500">Custom analysis tailored specifically for your target role and requirements.</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 bg-white px-3.5 py-1.5 rounded-xl border border-indigo-100 shadow-sm">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Projected Score Lift</span>
                      <span className="text-lg font-extrabold text-emerald-600 font-display animate-bounce">+24% Match Fit</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-6">
                    {(() => {
                      const parseFeedback = (text: string) => {
                        if (!text) return [];
                        const sections: { title: string; content: string }[] = [];
                        const regex = /(?:^|\n)(#{1,4})\s+([^\n]+)/g;
                        
                        let match;
                        const firstHeaderMatch = /(?:^|\n)(#{1,4})\s+([^\n]+)/.exec(text);
                        if (firstHeaderMatch && firstHeaderMatch.index > 0) {
                          const intro = text.substring(0, firstHeaderMatch.index).trim();
                          if (intro) {
                            sections.push({
                              title: "Summary Analysis",
                              content: intro
                            });
                          }
                        }
                        
                        const headerMatches: { title: string; start: number; contentStart: number }[] = [];
                        while ((match = regex.exec(text)) !== null) {
                          headerMatches.push({
                            title: match[2].trim().replace(/\*+/g, ''),
                            start: match.index,
                            contentStart: match.index + match[0].length
                          });
                        }
                        
                        for (let i = 0; i < headerMatches.length; i++) {
                          const current = headerMatches[i];
                          const next = headerMatches[i + 1];
                          const end = next ? next.start : text.length;
                          const content = text.substring(current.contentStart, end).trim();
                          sections.push({
                            title: current.title,
                            content: content
                          });
                        }
                        
                        if (sections.length === 0 && text.trim()) {
                          sections.push({
                            title: "AI Analysis Report",
                            content: text.trim()
                          });
                        }
                        
                        return sections;
                      };

                      return parseFeedback(optFeedback).map((section, idx) => {
                        const isKeywords = section.title.toLowerCase().includes('keyword') || section.title.toLowerCase().includes('key');
                        const isBullets = section.title.toLowerCase().includes('bullet') || section.title.toLowerCase().includes('improvement') || section.title.toLowerCase().includes('star');
                        const isStrategy = section.title.toLowerCase().includes('strategy') || section.title.toLowerCase().includes('tip') || section.title.toLowerCase().includes('content');

                        return (
                          <div 
                            key={idx} 
                            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-all duration-300 relative overflow-hidden"
                            style={{ animationDelay: `${idx * 100}ms` }}
                          >
                            {/* Visual accent top borders */}
                            <div className={`absolute top-0 left-0 right-0 h-1.5 ${
                              isKeywords ? 'bg-indigo-600' :
                              isBullets ? 'bg-purple-600' :
                              isStrategy ? 'bg-sky-500' : 'bg-slate-400'
                            }`} />

                            <h4 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2 font-display">
                              {isKeywords && <span className="p-1 bg-indigo-50 text-indigo-600 rounded-md">🔑</span>}
                              {isBullets && <span className="p-1 bg-purple-50 text-purple-600 rounded-md">📝</span>}
                              {isStrategy && <span className="p-1 bg-sky-50 text-sky-600 rounded-md">💡</span>}
                              {!isKeywords && !isBullets && !isStrategy && <span className="p-1 bg-slate-50 text-slate-600 rounded-md">📊</span>}
                              {section.title}
                            </h4>

                            {isKeywords ? (
                              <div className="space-y-4">
                                <p className="text-xs text-slate-500 leading-relaxed mb-3">
                                  Incorporate these exact terms organically into your skills, summary, and experience headings to bypass ATS scoring thresholds:
                                </p>
                                <div className="flex flex-wrap gap-2.5">
                                  {section.content
                                    .split(/[,\n•*-]+/)
                                    .map(s => s.trim().replace(/^[-*•]\s*/, ''))
                                    .filter(s => s.length > 1 && !s.startsWith('#'))
                                    .map((kw, kIdx) => (
                                      <span 
                                        key={kIdx} 
                                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 bg-gradient-to-r from-indigo-50 to-slate-50 hover:from-indigo-100 hover:to-indigo-50 text-indigo-700 rounded-xl border border-indigo-100/80 shadow-xs transition-all cursor-default"
                                      >
                                        <span className="h-2 w-2 rounded-full bg-indigo-600 animate-ping"></span>
                                        {kw}
                                      </span>
                                    ))}
                                </div>
                              </div>
                            ) : isBullets ? (
                              <div className="space-y-5">
                                <p className="text-xs text-slate-500 leading-relaxed">
                                  We transformed elements of your background using the STAR (Situation, Task, Action, Result) layout to emphasize quantifiable metrics and leadership outcomes:
                                </p>
                                <div className="space-y-4 font-sans text-sm text-slate-700">
                                  {(() => {
                                    const blocks = section.content.split('\n\n');
                                    return blocks.map((block, bIdx) => {
                                      const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
                                      const beforeLine = lines.find(l => l.toLowerCase().includes('before') || l.includes('❌') || l.toLowerCase().startsWith('original'));
                                      const afterLine = lines.find(l => l.toLowerCase().includes('after') || l.includes('✨') || l.toLowerCase().startsWith('optimized') || l.toLowerCase().startsWith('improved'));

                                      if (beforeLine || afterLine) {
                                        return (
                                          <div key={bIdx} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4.5 bg-slate-50/50 rounded-2xl border border-slate-200/70 hover:border-indigo-100 transition-all">
                                            <div className="bg-white p-3.5 rounded-xl border border-rose-100 hover:border-rose-200 transition-colors shadow-xs relative">
                                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-100 uppercase tracking-wide mb-2">
                                                ❌ Before
                                              </span>
                                              <p className="text-xs text-slate-500 leading-relaxed">
                                                {beforeLine ? beforeLine.replace(/^(Before|Original|❌):\s*/i, '').replace(/^\s*[-*•]\s*/, '') : 'Generic bullet point description.'}
                                              </p>
                                            </div>
                                            
                                            <div className="bg-gradient-to-br from-white to-emerald-50/20 p-3.5 rounded-xl border border-emerald-150 hover:border-emerald-200 transition-colors shadow-xs relative">
                                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-150 uppercase tracking-wide mb-2 animate-pulse">
                                                ✨ Optimized (STAR)
                                              </span>
                                              <p className="text-xs text-slate-800 font-medium leading-relaxed">
                                                {afterLine ? afterLine.replace(/^(After|Optimized|Improved|✨):\s*/i, '').replace(/^\s*[-*•]\s*/, '') : 'Impact-driven, metrics-backed bullet transformation.'}
                                              </p>
                                            </div>
                                          </div>
                                        );
                                      }

                                      return (
                                        <div key={bIdx} className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs leading-relaxed text-slate-600 whitespace-pre-line">
                                          {block}
                                        </div>
                                      );
                                    });
                                  })()}
                                </div>
                              </div>
                            ) : (
                              <div className="prose prose-sm text-slate-700 text-sm max-w-none whitespace-pre-wrap leading-relaxed font-sans border-l-2 border-indigo-100 pl-4 py-1">
                                {section.content}
                              </div>
                            )}
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              )}
            </div>
          )}

        </main>
      </div>

      {/* Application Submit Modal */}
      {applyingJob && (
        <div id="apply-modal" className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Submit Application</h3>
              <p className="text-sm text-slate-500">You are applying for <strong className="text-slate-800">{applyingJob.title}</strong> at {applyingJob.company}.</p>
            </div>

            <form onSubmit={handleApply} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1">Add a custom cover note (optional)</label>
                <textarea
                  id="apply-notes-textarea"
                  value={applicationNotes}
                  onChange={(e) => setApplicationNotes(e.target.value)}
                  rows={4}
                  placeholder="Introduce yourself briefly or add links to your portfolio..."
                  className="block w-full rounded-xl border border-slate-300 p-3 text-slate-955 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  id="cancel-apply-modal-btn"
                  type="button"
                  onClick={() => {
                    setApplyingJob(null);
                    setApplicationNotes('');
                  }}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="submit-apply-modal-btn"
                  type="submit"
                  disabled={isApplying}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <Send className="h-3 w-3" /> {isApplying ? 'Submitting...' : 'Submit My Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
