import React, { useState, useEffect } from 'react';
import {
  Briefcase, Plus, Eye, Trash2, CheckCircle, XCircle, Clock, Calendar,
  User, Mail, ArrowRight, RefreshCw, UserCheck, TrendingUp, DollarSign, MapPin,
  Sun, Moon
} from 'lucide-react';
import { motion } from 'motion/react';
import { User as UserType, Job, Application } from '../types';

interface EmployerProps {
  user: UserType;
  onLogout: () => void;
  isDark?: boolean;
  onToggleTheme?: () => void;
}

export default function EmployerDashboard({ user, onLogout, isDark = false, onToggleTheme }: EmployerProps) {
  const [activeTab, setActiveTab] = useState<'listings' | 'post' | 'applications'>('listings');

  // Job Posting State
  const [jobTitle, setJobTitle] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [jobSkills, setJobSkills] = useState('');
  const [jobExp, setJobExp] = useState<'Entry' | 'Mid' | 'Senior' | 'Lead' | 'Any'>('Mid');
  const [jobSalary, setJobSalary] = useState('');
  const [jobLocation, setJobLocation] = useState('Remote');
  const [jobType, setJobType] = useState<'Full-time' | 'Part-time' | 'Contract' | 'Remote'>('Remote');
  const [postLoading, setPostLoading] = useState(false);

  // Listings State
  const [myJobs, setMyJobs] = useState<Job[]>([]);
  const [listingsLoading, setListingsLoading] = useState(false);

  // Applications State
  const [applications, setApplications] = useState<Application[]>([]);
  const [appsLoading, setAppsLoading] = useState(false);
  const [updatingAppId, setUpdatingAppId] = useState<number | null>(null);

  // Global feedback banner
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showBanner = (type: 'success' | 'error', message: string) => {
    setBanner({ type, message });
    setTimeout(() => setBanner(null), 5000);
  };

  // Fetch My Posted Jobs
  const fetchMyJobs = async () => {
    setListingsLoading(true);
    try {
      const res = await fetch('/api/jobs');
      const data = await res.json();
      if (res.ok && data.jobs) {
        // Filter jobs posted by this specific employer
        const filtered = data.jobs.filter((j: Job) => j.employerId === user.id);
        setMyJobs(filtered);
      }
    } catch (err) {
      console.error('Error fetching jobs:', err);
    } finally {
      setListingsLoading(false);
    }
  };

  // Fetch Candidates Applications
  const fetchApplications = async () => {
    setAppsLoading(true);
    try {
      const res = await fetch(`/api/applications?role=employer&userId=${user.id}`);
      const data = await res.json();
      if (res.ok && data.applications) {
        // Compute local match score on client-side dynamically to ensure seamless live display
        const enrichedApps = data.applications.map((app: Application) => {
          const matchedJob = myJobs.find(j => j.id === app.jobId);
          let score = 20;

          if (matchedJob) {
            // Match skills (up to 50 pts)
            if (matchedJob.skills.length > 0 && app.seekerSkills.length > 0) {
              const matchedJobSkillsLower = matchedJob.skills.map(s => s.toLowerCase());
              const candidateSkillsLower = app.seekerSkills.map(s => s.toLowerCase());
              const matching = matchedJobSkillsLower.filter(s => candidateSkillsLower.includes(s));
              const skillRatio = matching.length / matchedJobSkillsLower.length;
              score += Math.round(skillRatio * 50);
            } else {
              score += 30;
            }

            // Match experience (up to 15 pts)
            const expHierarchy: Record<string, number> = { 'Entry': 1, 'Mid': 2, 'Senior': 3, 'Lead': 4 };
            const jobExpVal = expHierarchy[matchedJob.experience] || 0;
            const seekerExpVal = expHierarchy[app.seekerTitle] || 2; // Default Mid
            if (matchedJob.experience === 'Any' || seekerExpVal >= jobExpVal) {
              score += 15;
            } else if (seekerExpVal === jobExpVal - 1) {
              score += 8;
            }

            // Match location (up to 15 pts)
            const isJobRemote = matchedJob.location.toLowerCase().includes('remote');
            if (isJobRemote) {
              score += 15;
            } else {
              score += 5;
            }
          }

          score = Math.min(100, Math.max(0, score));
          return { ...app, matchScore: score };
        });

        // Sort applications by match score descending
        enrichedApps.sort((a: Application, b: Application) => (b.matchScore || 0) - (a.matchScore || 0));
        setApplications(enrichedApps);
      }
    } catch (err) {
      console.error('Error fetching applications:', err);
    } finally {
      setAppsLoading(false);
    }
  };

  // Handle Create Job Post
  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostLoading(true);
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: jobTitle,
          company: user.companyName || 'My Company',
          description: jobDesc,
          skills: jobSkills,
          experience: jobExp,
          salary: jobSalary,
          location: jobLocation,
          type: jobType,
          employerId: user.id
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to post job.');

      showBanner('success', `Job vacancy "${jobTitle}" successfully posted!`);
      // Reset Form
      setJobTitle('');
      setJobDesc('');
      setJobSkills('');
      setJobExp('Mid');
      setJobSalary('');
      setJobLocation('Remote');
      setJobType('Remote');
      // Go back to listings and reload
      setActiveTab('listings');
      fetchMyJobs();
    } catch (err: any) {
      showBanner('error', err.message);
    } finally {
      setPostLoading(false);
    }
  };

  // Handle Delete Job Post
  const handleDeleteJob = async (jobId: number) => {
    if (!confirm('Are you sure you want to archive and delete this active listing?')) return;

    try {
      const res = await fetch(`/api/jobs/${jobId}?employerId=${user.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete job.');

      showBanner('success', 'Listing deleted and archived successfully.');
      fetchMyJobs();
    } catch (err: any) {
      showBanner('error', err.message);
    }
  };

  // Handle Update Candidate Application Status
  const handleUpdateStatus = async (appId: number, status: Application['status']) => {
    setUpdatingAppId(appId);
    try {
      const res = await fetch(`/api/applications/${appId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update status.');

      showBanner('success', `Candidate application status updated to "${status}"`);
      fetchApplications();
    } catch (err: any) {
      showBanner('error', err.message);
    } finally {
      setUpdatingAppId(null);
    }
  };

  // Initial loads
  useEffect(() => {
    fetchMyJobs();
  }, []);

  // Update applications whenever myJobs list changes
  useEffect(() => {
    if (myJobs.length > 0) {
      fetchApplications();
    }
  }, [myJobs]);

  return (
    <div id="employer-dashboard" className="min-h-screen bg-transparent flex flex-col font-sans">
      {/* Banner */}
      {banner && (
        <div id="status-banner" className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg border text-sm max-w-sm flex gap-3 items-center animate-slideIn ${
          banner.type === 'success' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
            : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}>
          <CheckCircle className="h-5 w-5 flex-shrink-0" />
          <span>{banner.message}</span>
        </div>
      )}

      {/* Header */}
      <header className="bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-150 dark:border-slate-800 sticky top-0 z-40 shadow-sm transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 bg-indigo-600 dark:bg-indigo-500 rounded-xl flex items-center justify-center text-white font-extrabold text-lg shadow-sm">
              💼
            </div>
            <div>
              <span className="font-bold text-slate-900 dark:text-white text-lg tracking-tight font-display">AI Talent Engine</span>
              <span className="ml-2 text-[10px] bg-indigo-50 text-indigo-700 dark:bg-indigo-950/65 dark:text-cyan-400 py-0.5 px-2 rounded-full font-bold uppercase tracking-wider">Employer Dashboard</span>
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
              <p className="text-xs text-slate-500 dark:text-slate-400">{user.companyName || 'Recruiter'}</p>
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

      {/* Hero Header Area */}
      <div className="bg-white/90 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800/80 py-6 backdrop-blur-md transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white font-display">{user.companyName || 'Employer Hub'}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl line-clamp-1">{user.companyDesc || 'Post vacancies and manage your matching candidates using our AI recommendation score.'}</p>
          </div>
          <button
            id="post-job-hero-btn"
            onClick={() => setActiveTab('post')}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Plus className="h-4 w-4" /> Post a Job Vacancy
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow flex flex-col md:flex-row gap-8 w-full">
        {/* Sidebar Navigation */}
        <nav className="w-full md:w-64 flex flex-row md:flex-col gap-1 overflow-x-auto pb-4 md:pb-0 md:border-r border-slate-200 pr-0 md:pr-6 h-fit shrink-0">
          <button
            id="tab-listings"
            onClick={() => {
              setActiveTab('listings');
              fetchMyJobs();
            }}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all text-left whitespace-nowrap cursor-pointer ${
              activeTab === 'listings'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Briefcase className="h-4 w-4" /> Active Listings ({myJobs.length})
          </button>
          <button
            id="tab-post"
            onClick={() => setActiveTab('post')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all text-left whitespace-nowrap cursor-pointer ${
              activeTab === 'post'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Plus className="h-4 w-4" /> Post a New Job
          </button>
          <button
            id="tab-applications"
            onClick={() => {
              setActiveTab('applications');
              fetchApplications();
            }}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all text-left whitespace-nowrap cursor-pointer ${
              activeTab === 'applications'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <UserCheck className="h-4 w-4" /> Candidate Inbox ({applications.length})
          </button>
        </nav>

        {/* Core Contents */}
        <main className="flex-grow min-w-0 bg-white/90 dark:bg-slate-900/70 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-150 dark:border-slate-800/80 transition-all duration-300">
          
          {/* ==================== 1. ACTIVE JOB LISTINGS TAB ==================== */}
          {activeTab === 'listings' && (
            <div id="tab-listings-content" className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Your Active Job Openings</h2>
                  <p className="text-sm text-slate-500">Currently active vacancies published on the platform and visible to job seekers.</p>
                </div>
                <button
                  id="refresh-listings-btn"
                  onClick={fetchMyJobs}
                  disabled={listingsLoading}
                  className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer text-slate-600"
                >
                  <RefreshCw className={`h-3 w-3 ${listingsLoading ? 'animate-spin' : ''}`} /> Refresh
                </button>
              </div>

              {listingsLoading ? (
                <div className="text-center py-12">
                  <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin mx-auto mb-2" />
                  <p className="text-sm text-slate-500">Loading your published jobs...</p>
                </div>
              ) : myJobs.length === 0 ? (
                <div className="text-center py-12 text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-250">
                  <Plus className="h-12 w-12 mx-auto text-slate-300 mb-3" />
                  <p className="font-semibold text-slate-800">You haven't posted any jobs yet!</p>
                  <p className="text-xs mt-1">Publish a job vacancy to start receiving high-match candidate recommendations.</p>
                  <button
                    id="post-first-job-btn"
                    onClick={() => setActiveTab('post')}
                    className="mt-4 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl cursor-pointer shadow-sm transition-colors"
                  >
                    Post Your First Job Opening
                  </button>
                </div>
              ) : (
                <div id="active-jobs-list" className="space-y-4">
                  {myJobs.map((job) => (
                    <div
                      key={job.id}
                      className="p-5 border border-slate-200 rounded-2xl bg-white hover:border-slate-300 transition-all flex flex-col md:flex-row justify-between items-start gap-4"
                    >
                      <div className="space-y-2 max-w-xl">
                        <h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
                        
                        <div className="flex flex-wrap text-xs text-slate-500 gap-y-1 gap-x-4">
                          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {job.location} ({job.type})</span>
                          <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" /> {job.salary}</span>
                          <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3" /> Preferred Exp: {job.experience}</span>
                        </div>

                        <p className="text-sm text-slate-600 line-clamp-2">{job.description}</p>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {job.skills.map((skill, i) => (
                            <span key={i} className="text-[11px] bg-slate-50 text-slate-600 border border-slate-200 py-0.5 px-2 rounded-md">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0">
                        <button
                          id={`view-apps-for-job-${job.id}`}
                          onClick={() => {
                            setActiveTab('applications');
                            fetchApplications();
                          }}
                          className="px-3.5 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-xs font-semibold cursor-pointer text-slate-700 flex items-center gap-1.5"
                        >
                          <Eye className="h-3.5 w-3.5" /> View Applicants
                        </button>
                        <button
                          id={`delete-job-btn-${job.id}`}
                          onClick={() => handleDeleteJob(job.id)}
                          className="p-2 border border-red-200 rounded-xl hover:bg-red-50 text-red-600 cursor-pointer transition-colors"
                          title="Delete Listing"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== 2. POST A NEW JOB TAB ==================== */}
          {activeTab === 'post' && (
            <div id="tab-post-content" className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Publish a New Job Opening</h2>
                <p className="text-sm text-slate-500">Post a new position with details, salary bounds, preferred location, and list essential skills.</p>
              </div>

              <form onSubmit={handlePostJob} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-slate-700 block mb-1">Position / Job Title</label>
                    <input
                      id="post-title-input"
                      type="text"
                      required
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="e.g. Senior Frontend React Developer"
                      className="block w-full rounded-xl border border-slate-300 p-3 text-slate-900 focus:border-indigo-500 focus:outline-none text-sm bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-700 block mb-1">Target Base Location</label>
                    <input
                      id="post-location-input"
                      type="text"
                      required
                      value={jobLocation}
                      onChange={(e) => setJobLocation(e.target.value)}
                      placeholder="e.g. Remote, Chicago, IL"
                      className="block w-full rounded-xl border border-slate-300 p-3 text-slate-900 focus:border-indigo-500 focus:outline-none text-sm bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-700 block mb-1">Required Skills (comma separated)</label>
                    <input
                      id="post-skills-input"
                      type="text"
                      required
                      value={jobSkills}
                      onChange={(e) => setJobSkills(e.target.value)}
                      placeholder="React, TypeScript, Tailwind CSS, Jest"
                      className="block w-full rounded-xl border border-slate-300 p-3 text-slate-900 focus:border-indigo-500 focus:outline-none text-sm bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-semibold text-slate-700 block mb-1">Experience Preferred</label>
                      <select
                        id="post-exp-select"
                        value={jobExp}
                        onChange={(e: any) => setJobExp(e.target.value)}
                        className="block w-full rounded-xl border border-slate-300 p-3 text-slate-900 text-sm focus:border-indigo-500 focus:outline-none bg-white"
                      >
                        <option value="Entry">Entry (0-2 years)</option>
                        <option value="Mid">Mid (2-5 years)</option>
                        <option value="Senior">Senior (5+ years)</option>
                        <option value="Lead">Lead / Architect</option>
                        <option value="Any">No Requirement</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-slate-700 block mb-1">Employment Type</label>
                      <select
                        id="post-type-select"
                        value={jobType}
                        onChange={(e: any) => setJobType(e.target.value)}
                        className="block w-full rounded-xl border border-slate-300 p-3 text-slate-900 text-sm focus:border-indigo-500 focus:outline-none bg-white"
                      >
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Contract">Contract</option>
                        <option value="Remote">Remote Only</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-700 block mb-1">Target Annual Salary Range</label>
                    <input
                      id="post-salary-input"
                      type="text"
                      required
                      value={jobSalary}
                      onChange={(e) => setJobSalary(e.target.value)}
                      placeholder="e.g. $100,000 - $125,000"
                      className="block w-full rounded-xl border border-slate-300 p-3 text-slate-900 focus:border-indigo-500 focus:outline-none text-sm bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-700 block mb-1">Comprehensive Job Description</label>
                  <textarea
                    id="post-desc-textarea"
                    required
                    value={jobDesc}
                    onChange={(e) => setJobDesc(e.target.value)}
                    rows={5}
                    placeholder="Provide a compelling description of the role, daily responsibilities, ideal candidate qualities, and additional benefits..."
                    className="block w-full rounded-xl border border-slate-300 p-3 text-slate-900 text-sm focus:border-indigo-500 focus:outline-none bg-white"
                  />
                </div>

                <div className="flex gap-3 justify-end">
                  <button
                    id="cancel-post-btn"
                    type="button"
                    onClick={() => setActiveTab('listings')}
                    className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 font-semibold text-sm rounded-xl cursor-pointer text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    id="submit-post-btn"
                    type="submit"
                    disabled={postLoading}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl cursor-pointer shadow-md disabled:opacity-50"
                  >
                    {postLoading ? 'Publishing...' : 'Publish Job Listing'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ==================== 3. CANDIDATE APPLICATIONS INBOX TAB ==================== */}
          {activeTab === 'applications' && (
            <div id="tab-applications-content" className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Candidate Applications Inbox</h2>
                  <p className="text-sm text-slate-500">Candidates who applied for your listings, ordered by computed compatibility scores.</p>
                </div>
                <button
                  id="refresh-apps-btn"
                  onClick={fetchApplications}
                  disabled={appsLoading}
                  className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer text-slate-600"
                >
                  <RefreshCw className={`h-3 w-3 ${appsLoading ? 'animate-spin' : ''}`} /> Refresh Inbox
                </button>
              </div>

              {appsLoading ? (
                <div className="text-center py-12">
                  <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin mx-auto mb-2" />
                  <p className="text-sm text-slate-500">Retrieving applicant profiles...</p>
                </div>
              ) : applications.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <UserCheck className="h-12 w-12 mx-auto text-slate-300 mb-3" />
                  <p className="font-semibold text-slate-800">No applications received yet.</p>
                  <p className="text-xs mt-1">Once candidates apply for your active listings, their profiles and match ratios will show up here.</p>
                </div>
              ) : (
                <motion.div 
                  id="candidate-apps-list" 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ staggerChildren: 0.1 }}
                  className="space-y-6"
                >
                  {applications.map((app) => (
                    <motion.div
                      key={app.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ y: -4, scale: 1.005 }}
                      transition={{ type: "spring", stiffness: 100, damping: 15 }}
                      className="p-5 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900/40 space-y-4 shadow-sm hover:shadow-lg transition-all"
                    >
                      {/* Top Candidate Metadata Row */}
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">{app.seekerName}</h3>
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-100/50 dark:border-indigo-900/50">
                              {app.seekerTitle}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <Briefcase className="h-3 w-3" /> Applied to: <strong className="text-slate-700 dark:text-slate-200 font-bold">{app.jobTitle}</strong>
                          </p>
                        </div>

                        {/* Match Progress indicator */}
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right">
                            <span className="text-xs text-slate-400 dark:text-slate-500 block font-semibold uppercase">Profile Match</span>
                            <span className="text-base font-bold text-slate-900 dark:text-white">{(app.matchScore || 0)}%</span>
                          </div>
                          
                          {/* Circle radial style or simple heavy bar */}
                          <div className="w-12 h-12 rounded-full border-4 border-slate-100 dark:border-slate-800 flex items-center justify-center relative overflow-hidden shrink-0">
                            <div className="absolute inset-0 flex items-center justify-center font-bold text-xs text-slate-800 dark:text-slate-200">
                              {(app.matchScore || 0)}%
                            </div>
                            {/* Visual Progress ring/bar logic */}
                            <div className="absolute bottom-0 left-0 right-0 h-2 bg-indigo-600 dark:bg-indigo-500 animate-pulse" style={{ height: `${app.matchScore || 0}%`, opacity: 0.3 }}></div>
                          </div>
                        </div>
                      </div>

                      {/* Candidate Skills */}
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Candidate Skills:</span>
                        <div className="flex flex-wrap gap-1">
                          {app.seekerSkills.length === 0 ? (
                            <span className="text-xs text-slate-500 italic">No skills specified on profile.</span>
                          ) : (
                            app.seekerSkills.map((s, i) => (
                              <span key={i} className="text-[11px] bg-slate-50 dark:bg-slate-950/55 text-slate-700 dark:text-slate-300 font-semibold border border-slate-150 dark:border-slate-800 py-0.5 px-2 rounded-md">
                                {s}
                              </span>
                            ))
                          )}
                        </div>
                      </div>

                      {/* Cover notes if any */}
                      {app.notes && (
                        <div className="p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl text-xs text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-800/80 font-mono">
                          <strong className="text-slate-700 dark:text-slate-200 block text-[10px] uppercase tracking-wider mb-0.5">Applicant Note:</strong>
                          "{app.notes}"
                        </div>
                      )}

                      {/* Interactive Actions footer */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <Clock className="h-3.5 w-3.5" />
                          <span>Status: </span>
                          <strong className={`font-semibold ${
                            app.status === 'Accepted' ? 'text-emerald-600' :
                            app.status === 'Rejected' ? 'text-rose-600' :
                            app.status === 'Interviewing' ? 'text-purple-600' :
                            app.status === 'Reviewing' ? 'text-blue-600' :
                            'text-slate-600'
                          }`}>{app.status}</strong>
                        </div>

                        {/* Status Select action buttons */}
                        <div className="flex items-center gap-1">
                          <button
                            id={`status-review-${app.id}`}
                            onClick={() => handleUpdateStatus(app.id, 'Reviewing')}
                            disabled={updatingAppId === app.id || app.status === 'Reviewing'}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 bg-white hover:bg-slate-50 cursor-pointer disabled:opacity-50"
                          >
                            Review
                          </button>
                          <button
                            id={`status-interview-${app.id}`}
                            onClick={() => handleUpdateStatus(app.id, 'Interviewing')}
                            disabled={updatingAppId === app.id || app.status === 'Interviewing'}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-purple-600 bg-white hover:bg-purple-50 cursor-pointer disabled:opacity-50"
                          >
                            Interview
                          </button>
                          <button
                            id={`status-accept-${app.id}`}
                            onClick={() => handleUpdateStatus(app.id, 'Accepted')}
                            disabled={updatingAppId === app.id || app.status === 'Accepted'}
                            className="px-2.5 py-1.5 rounded-lg border border-emerald-200 text-xs font-semibold text-emerald-700 bg-white hover:bg-emerald-50 cursor-pointer disabled:opacity-50"
                          >
                            Accept
                          </button>
                          <button
                            id={`status-reject-${app.id}`}
                            onClick={() => handleUpdateStatus(app.id, 'Rejected')}
                            disabled={updatingAppId === app.id || app.status === 'Rejected'}
                            className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-xs font-semibold text-rose-700 bg-white hover:bg-rose-50 cursor-pointer disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
