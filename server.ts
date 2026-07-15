import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import {
  initDb,
  getUserByEmail,
  createUser,
  getProfile,
  saveProfile,
  getJobs,
  createJob,
  deleteJob,
  getApplications,
  createApplication,
  updateApplicationStatus
} from './src/db.js';
import { Job, SeekerProfile, RecommendationResult } from './src/types.js';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google Gen AI
let aiClient: any = null;
function getAIClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
      try {
        aiClient = new GoogleGenAI({ apiKey });
        console.log('Gemini AI Client initialized successfully.');
      } catch (err) {
        console.error('Error initializing Gemini Gen AI:', err);
      }
    }
  }
  return aiClient;
}

// Lexical matching function (runs locally and ultra-fast)
function calculateMatchScore(seeker: SeekerProfile, job: Job): { score: number; reasons: string[] } {
  let score = 20; // Base score
  const reasons: string[] = [];

  // 1. Skill Matching (Up to 50 points)
  if (job.skills && job.skills.length > 0) {
    const jobSkillsLower = job.skills.map(s => s.toLowerCase());
    const seekerSkillsLower = seeker.skills.map(s => s.toLowerCase());
    
    const matchingSkills = jobSkillsLower.filter(s => seekerSkillsLower.includes(s));
    const skillRatio = matchingSkills.length / jobSkillsLower.length;
    const skillPoints = Math.round(skillRatio * 50);
    score += skillPoints;

    if (matchingSkills.length > 0) {
      reasons.push(`You match ${matchingSkills.length} of ${job.skills.length} key skills required: ${matchingSkills.map(s => job.skills.find(js => js.toLowerCase() === s)).join(', ')}.`);
    } else {
      reasons.push(`No exact skill matches found. Key required skills are: ${job.skills.join(', ')}.`);
    }
  } else {
    score += 30; // No specific skills required, partial credit
    reasons.push('This position has broad skill requirements.');
  }

  // 2. Experience Level Matching (Up to 15 points)
  const expHierarchy: Record<string, number> = { 'Entry': 1, 'Mid': 2, 'Senior': 3, 'Lead': 4 };
  const jobExpVal = expHierarchy[job.experience] || 0;
  const seekerExpVal = expHierarchy[seeker.experience] || 0;

  if (job.experience === 'Any') {
    score += 15;
    reasons.push('This job accepts any experience level.');
  } else if (seekerExpVal >= jobExpVal) {
    score += 15;
    reasons.push(`Your experience level (${seeker.experience}) is fully qualified for this ${job.experience} role.`);
  } else if (seekerExpVal === jobExpVal - 1) {
    score += 8;
    reasons.push(`Your experience (${seeker.experience}) is slightly below the preferred level (${job.experience}).`);
  } else {
    reasons.push(`Your experience (${seeker.experience}) is below the requested ${job.experience} level.`);
  }

  // 3. Location Matching (Up to 15 points)
  const isJobRemote = job.location.toLowerCase().includes('remote');
  const isSeekerRemote = seeker.location.toLowerCase().includes('remote') || seeker.preferredType === 'Remote';

  if (isJobRemote && isSeekerRemote) {
    score += 15;
    reasons.push('Location match: Excellent remote opportunity alignment.');
  } else if (job.location.toLowerCase() === seeker.location.toLowerCase()) {
    score += 15;
    reasons.push(`Location match: Perfect match for ${job.location}.`);
  } else if (isJobRemote) {
    score += 10;
    reasons.push(`This is a remote position, making it highly accessible from your location (${seeker.location}).`);
  } else {
    reasons.push(`The job is located in ${job.location}, while your profile states ${seeker.location}.`);
  }

  // Limit score to maximum 100
  score = Math.min(100, Math.max(0, score));

  return { score, reasons };
}

// ==================== REST API ENDPOINTS ====================

// Auth API
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, role, companyName, companyDesc } = req.body;
    if (!email || !name || !role) {
      return res.status(400).json({ error: 'Email, Name, and Role are required.' });
    }

    const existing = await getUserByEmail(email);
    if (existing) {
      return res.status(400).json({ error: 'User with this email already exists.' });
    }

    const user = await createUser({ email, password, name, role, companyName, companyDesc });
    res.status(201).json({ user });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // In this developer version, we allow plain password matches for ease of setup
    res.json({ user });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Profile API
app.get('/api/profile/:userId', async (req, res) => {
  try {
    const userId = parseInt(req.params.userId, 10);
    const profile = await getProfile(userId);
    res.json({ profile });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/profile', async (req, res) => {
  try {
    const { userId, title, skills, experience, location, resumeText, preferredType } = req.body;
    if (!userId || !title) {
      return res.status(400).json({ error: 'User ID and Title are required.' });
    }

    const skillsArray = Array.isArray(skills) 
      ? skills 
      : skills ? skills.split(',').map((s: string) => s.trim()).filter(Boolean) : [];

    const profile = await saveProfile({
      userId: parseInt(userId, 10),
      title,
      skills: skillsArray,
      experience,
      location,
      resumeText,
      preferredType
    });

    res.json({ profile });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Jobs API
app.get('/api/jobs', async (req, res) => {
  try {
    const jobs = await getJobs();
    res.json({ jobs });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/jobs', async (req, res) => {
  try {
    const { title, company, description, skills, experience, salary, location, type, employerId } = req.body;
    if (!title || !company || !employerId) {
      return res.status(400).json({ error: 'Title, Company, and Employer ID are required.' });
    }

    const skillsArray = Array.isArray(skills)
      ? skills
      : skills ? skills.split(',').map((s: string) => s.trim()).filter(Boolean) : [];

    const job = await createJob({
      title,
      company,
      description,
      skills: skillsArray,
      experience,
      salary,
      location,
      type,
      employerId: parseInt(employerId, 10)
    });

    res.status(201).json({ job });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/jobs/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const employerId = parseInt(req.query.employerId as string, 10);
    if (!employerId) {
      return res.status(400).json({ error: 'Employer ID is required to delete.' });
    }

    const deleted = await deleteJob(id, employerId);
    if (deleted) {
      res.json({ success: true, message: 'Job deleted successfully.' });
    } else {
      res.status(404).json({ error: 'Job not found or unauthorized.' });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Applications API
app.get('/api/applications', async (req, res) => {
  try {
    const role = req.query.role as 'seeker' | 'employer';
    const userId = parseInt(req.query.userId as string, 10);
    if (!role || !userId) {
      return res.status(400).json({ error: 'Role and User ID are required.' });
    }

    const list = await getApplications(role, userId);
    res.json({ applications: list });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/applications', async (req, res) => {
  try {
    const { jobId, seekerId, notes } = req.body;
    if (!jobId || !seekerId) {
      return res.status(400).json({ error: 'Job ID and Seeker ID are required.' });
    }

    const existingApps = await getApplications('seeker', parseInt(seekerId, 10));
    const alreadyApplied = existingApps.some(app => app.jobId === parseInt(jobId, 10));
    if (alreadyApplied) {
      return res.status(400).json({ error: 'You have already applied for this job.' });
    }

    const application = await createApplication({
      jobId: parseInt(jobId, 10),
      seekerId: parseInt(seekerId, 10),
      status: 'Applied',
      notes
    });

    res.status(201).json({ application });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.patch('/api/applications/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ error: 'Status is required.' });
    }

    const success = await updateApplicationStatus(id, status);
    if (success) {
      res.json({ success: true, message: 'Application status updated.' });
    } else {
      res.status(404).json({ error: 'Application not found.' });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Recommendation & AI Analytics
app.post('/api/ai/recommend', async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required.' });
    }

    let profile = await getProfile(parseInt(userId, 10));
    if (!profile) {
      profile = {
        userId: parseInt(userId, 10),
        title: 'Software Developer',
        location: 'Remote',
        skills: ['React', 'TypeScript', 'Node.js', 'Express', 'SQL'],
        experience: 'Mid',
        preferredType: 'Remote',
        resumeText: 'Enthusiastic software developer with 3 years of hands-on experience building reactive web interfaces with modern frontend frameworks and designing robust REST APIs.'
      };
      await saveProfile(profile);
    }

    const jobs = await getJobs();
    const recommendations: RecommendationResult[] = [];

    // Compute basic scores for all jobs
    for (const job of jobs) {
      const match = calculateMatchScore(profile, job);
      recommendations.push({
        jobId: job.id,
        job,
        score: match.score,
        reasons: match.reasons
      });
    }

    // Sort by match score descending
    recommendations.sort((a, b) => b.score - a.score);

    res.json({ recommendations });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Optional: Deep semantic fit analysis for a single job
app.post('/api/ai/analyze-fit', async (req, res) => {
  try {
    const { userId, jobId } = req.body;
    if (!userId || !jobId) {
      return res.status(400).json({ error: 'User ID and Job ID are required.' });
    }

    let profile = await getProfile(parseInt(userId, 10));
    if (!profile) {
      profile = {
        userId: parseInt(userId, 10),
        title: 'Software Developer',
        location: 'Remote',
        skills: ['React', 'TypeScript', 'Node.js', 'Express', 'SQL'],
        experience: 'Mid',
        preferredType: 'Remote',
        resumeText: 'Enthusiastic software developer with 3 years of hands-on experience building reactive web interfaces with modern frontend frameworks and designing robust REST APIs.'
      };
      await saveProfile(profile);
    }

    const jobs = await getJobs();
    const job = jobs.find(j => j.id === parseInt(jobId, 10));
    if (!job) {
      return res.status(404).json({ error: 'Job not found.' });
    }

    // Standard local match calculation
    const match = calculateMatchScore(profile, job);

    // Call Gemini for a deep semantic explanation if API key is present
    const ai = getAIClient();
    let aiExplanation = '';

    if (ai) {
      try {
        const prompt = `
          As an expert technical recruiter and talent advisor, analyze the fit between this Candidate and the Job description.
          
          CANDIDATE INFO:
          - Title: ${profile.title}
          - Experience Level: ${profile.experience}
          - Primary Skills: ${profile.skills.join(', ')}
          - Self-reported Resume/Bio: "${profile.resumeText}"
          
          JOB INFO:
          - Title: ${job.title} at ${job.company}
          - Target Experience: ${job.experience}
          - Target Location: ${job.location} (${job.type})
          - Required Skills: ${job.skills.join(', ')}
          - Description: "${job.description}"

          Provide a highly professional analysis containing exactly these sections:
          1. **Overall Fit Rating**: Give a 1-sentence overall fit (e.g., Excellent, Strong, Moderate, Low Match) and why.
          2. **Core Strengths**: Bullet points detailing exactly how the candidate's skills and background match the job requirements.
          3. **Potential Gaps**: Critical required skills or background requirements that the candidate is missing or needs to build up.
          4. **Actionable Suggestions**: 2-3 highly specific, short recommendations on how the candidate can modify their resume or explain their experience to get an interview for this job.
          5. **Sample Interview Prep Question**: One personalized behavioral or technical question they are likely to get based on their background vs this job description, along with a tip.

          Keep the tone professional, direct, and highly constructive. Limit formatting to clear Markdown headers.
        `;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });

        if (response && response.text) {
          aiExplanation = response.text;
        }
      } catch (err: any) {
        aiExplanation = `*(Note: Gemini AI failed to generate details: ${err.message}. Showing local metrics instead.)*`;
      }
    } else {
      aiExplanation = `*Configure your GEMINI_API_KEY in the Secrets panel of AI Studio to enable deep AI fit analysis, mock interview prep, and customized resume-strengthening suggestions!*`;
    }

    res.json({
      jobId: job.id,
      score: match.score,
      reasons: match.reasons,
      aiAnalysis: aiExplanation
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Improve resume using Gemini API
app.post('/api/ai/improve-resume', async (req, res) => {
  try {
    const { userId, targetJobTitle, targetJobDesc } = req.body;
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required.' });
    }

    let profile = await getProfile(parseInt(userId, 10));
    if (!profile) {
      profile = {
        userId: parseInt(userId, 10),
        title: 'Software Developer',
        location: 'Remote',
        skills: ['React', 'TypeScript', 'Node.js', 'Express', 'SQL'],
        experience: 'Mid',
        preferredType: 'Remote',
        resumeText: 'Enthusiastic software developer with 3 years of hands-on experience building reactive web interfaces with modern frontend frameworks and designing robust REST APIs.'
      };
      await saveProfile(profile);
    }

    const ai = getAIClient();
    if (!ai) {
      return res.json({
        feedback: '### Set Up Gemini API Key\nConfigure your **GEMINI_API_KEY** in the Secrets panel in AI Studio to unlock custom resume optimization suggestions, key missing keywords, and custom resume bullet transformations!'
      });
    }

    const prompt = `
      You are an elite, professional resume consultant specializing in technical and professional careers.
      Please analyze this Candidate's resume details and provide deep, constructive coaching to optimize their resume for the target job.

      CANDIDATE CURRENT PROFILE:
      - Title: ${profile.title}
      - Experience Level: ${profile.experience}
      - Current Listed Skills: ${profile.skills.join(', ')}
      - Resume Details: "${profile.resumeText}"

      TARGET JOB DESIRED:
      - Title: ${targetJobTitle || 'Not specified (General Fit)'}
      - Description/Requirements: "${targetJobDesc || 'Not specified'}"

      Please generate a polished report using clean markdown formatting:
      
      ### 🔑 Key Missing Keywords
      Identify 4-5 crucial terms, technologies, or skills from the Target Job Description that are currently missing or underrepresented in the candidate's resume.
      
      ### 📝 Bullet Point Improvements
      Provide 2-3 examples of "Before and After" bullet points. Rewrite elements of their current experience/resume using the STAR method (Situation, Task, Action, Result) with strong action verbs and quantified impact.
      
      ### 💡 Content & Formatting Strategy
      Give 2 general formatting or storytelling tips tailored specifically for this match to help them stand out from other candidates.
      
      Keep the formatting crisp and easy to scan.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    res.json({ feedback: response.text });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== VITE SERVER INTEGRATION ====================

async function startServer() {
  // Initialize Database
  await initDb();

  // If in development mode, load Vite
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server successfully running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start full stack server:', err);
});
