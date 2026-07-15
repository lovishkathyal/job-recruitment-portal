export interface User {
  id: number;
  email: string;
  name: string;
  role: 'seeker' | 'employer';
  companyName?: string;
  companyDesc?: string;
}

export interface SeekerProfile {
  userId: number;
  title: string;
  skills: string[];
  experience: 'Entry' | 'Mid' | 'Senior' | 'Lead';
  location: string;
  resumeText: string;
  preferredType: 'Full-time' | 'Part-time' | 'Contract' | 'Remote' | 'Any';
}

export interface Job {
  id: number;
  title: string;
  company: string;
  description: string;
  skills: string[];
  experience: 'Entry' | 'Mid' | 'Senior' | 'Lead' | 'Any';
  salary: string;
  location: string;
  type: 'Full-time' | 'Part-time' | 'Contract' | 'Remote';
  employerId: number;
  createdAt: string;
}

export interface Application {
  id: number;
  jobId: number;
  seekerId: number;
  seekerName: string;
  seekerTitle: string;
  seekerSkills: string[];
  jobTitle: string;
  company: string;
  status: 'Applied' | 'Reviewing' | 'Interviewing' | 'Accepted' | 'Rejected';
  appliedAt: string;
  notes?: string;
  matchScore?: number;
}

export interface RecommendationResult {
  jobId: number;
  job: Job;
  score: number;
  reasons: string[];
  aiAnalysis?: string;
}
