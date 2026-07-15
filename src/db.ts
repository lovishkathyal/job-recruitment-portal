import fs from 'fs/promises';
import path from 'path';
import mysql from 'mysql2/promise';
import { User, SeekerProfile, Job, Application } from './types.js';

const DB_FILE_PATH = path.join(process.cwd(), 'database.json');

// Configuration for MySQL (from user environment or fallback)
const MYSQL_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_NAME || 'job_rec_db',
  port: parseInt(process.env.DB_PORT || '3306', 10),
};

let mysqlPool: mysql.Pool | null = null;
let useMysql = false;

// Default initial data for the JSON database to ensure a rich preview experience
const INITIAL_JSON_DATA = {
  users: [
    { id: 1, email: 'candidate@example.com', password: 'password123', name: 'Alex Johnson', role: 'seeker' },
    { id: 2, email: 'employer@example.com', password: 'password123', name: 'Sarah Smith', role: 'employer', companyName: 'TechCorp', companyDesc: 'Building the future of developer tools and smart productivity platforms.' }
  ],
  profiles: [
    {
      userId: 1,
      title: 'Software Engineer',
      skills: ['React', 'TypeScript', 'Node.js', 'Express', 'Tailwind CSS', 'SQL'],
      experience: 'Mid',
      location: 'Remote',
      resumeText: 'Full-stack developer with 3 years of experience specializing in React frontend development and Node.js APIs. Built scalable interfaces, designed relational schemas, and integrated third-party payment gateways.',
      preferredType: 'Remote'
    }
  ],
  jobs: [
    {
      id: 1,
      title: 'Frontend React Developer',
      company: 'TechCorp',
      description: 'We are looking for a skilled React Developer to join our core product team. You will be building responsive user interfaces, optimizing application performance, and collaborating closely with product designers. Experience with Tailwind CSS and state management is required.',
      skills: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
      experience: 'Mid',
      salary: '$90,000 - $110,000',
      location: 'Remote',
      type: 'Remote',
      employerId: 2,
      createdAt: new Date().toISOString()
    },
    {
      id: 2,
      title: 'Full Stack Node.js Engineer',
      company: 'TechCorp',
      description: 'Join us to build scalable backends, design reliable APIs, and maintain our database schemas. You will work on microservices and ensure our system runs smoothly under high load. Knowledge of SQL databases, Express, and cloud deployments is essential.',
      skills: ['Node.js', 'Express', 'SQL', 'TypeScript'],
      experience: 'Mid',
      salary: '$100,000 - $130,000',
      location: 'San Francisco, CA',
      type: 'Full-time',
      employerId: 2,
      createdAt: new Date().toISOString()
    },
    {
      id: 3,
      title: 'Lead Product Designer',
      company: 'DesignFlow',
      description: 'Lead a small team of product designers to redefine visual and user experiences across our SaaS products. Must be comfortable creating high-fidelity wireframes, mapping user journeys, and styling with modern responsive patterns.',
      skills: ['Figma', 'UI/UX', 'CSS', 'Product Design'],
      experience: 'Lead',
      salary: '$130,000 - $160,000',
      location: 'Hybrid / New York',
      type: 'Full-time',
      employerId: 2,
      createdAt: new Date().toISOString()
    }
  ],
  applications: [
    {
      id: 1,
      jobId: 1,
      seekerId: 1,
      status: 'Applied',
      appliedAt: new Date().toISOString(),
      notes: 'Excited about the modern tech stack!'
    }
  ]
};

// JSON Database Helper Methods
async function readJsonDb(): Promise<typeof INITIAL_JSON_DATA> {
  try {
    const content = await fs.readFile(DB_FILE_PATH, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    // If file doesn't exist, create it with initial data
    await writeJsonDb(INITIAL_JSON_DATA);
    return INITIAL_JSON_DATA;
  }
}

async function writeJsonDb(data: typeof INITIAL_JSON_DATA): Promise<void> {
  await fs.writeFile(DB_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

// Database Initialization
export async function initDb() {
  // Check if user explicitly activated MySQL
  const envDbType = process.env.DB_TYPE || '';
  if (envDbType.toLowerCase() === 'mysql' || process.env.DB_HOST) {
    try {
      console.log('Attempting to connect to MySQL database at:', MYSQL_CONFIG.host);
      // Create pool
      mysqlPool = mysql.createPool({
        host: MYSQL_CONFIG.host,
        user: MYSQL_CONFIG.user,
        password: MYSQL_CONFIG.password,
        port: MYSQL_CONFIG.port,
        connectionLimit: 5,
      });

      // Try connection and create database if not exists
      const connection = await mysqlPool.getConnection();
      console.log('MySQL connection successful. Creating database if needed...');
      await connection.query(`CREATE DATABASE IF NOT EXISTS \`${MYSQL_CONFIG.database}\``);
      connection.release();

      // Switch to pool with database selected
      mysqlPool = mysql.createPool({
        ...MYSQL_CONFIG,
        connectionLimit: 10,
      });

      // Create Tables
      const poolConn = await mysqlPool.getConnection();
      
      await poolConn.query(`
        CREATE TABLE IF NOT EXISTS users (
          id INT AUTO_INCREMENT PRIMARY KEY,
          email VARCHAR(255) NOT NULL UNIQUE,
          password VARCHAR(255) NOT NULL,
          name VARCHAR(255) NOT NULL,
          role VARCHAR(50) NOT NULL,
          company_name VARCHAR(255),
          company_desc TEXT
        )
      `);

      await poolConn.query(`
        CREATE TABLE IF NOT EXISTS profiles (
          user_id INT PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          skills TEXT NOT NULL,
          experience VARCHAR(100) NOT NULL,
          location VARCHAR(255) NOT NULL,
          resume_text TEXT NOT NULL,
          preferred_type VARCHAR(100) NOT NULL,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      await poolConn.query(`
        CREATE TABLE IF NOT EXISTS jobs (
          id INT AUTO_INCREMENT PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          company VARCHAR(255) NOT NULL,
          description TEXT NOT NULL,
          skills TEXT NOT NULL,
          experience VARCHAR(100) NOT NULL,
          salary VARCHAR(100) NOT NULL,
          location VARCHAR(255) NOT NULL,
          type VARCHAR(100) NOT NULL,
          employer_id INT NOT NULL,
          created_at VARCHAR(100) NOT NULL,
          FOREIGN KEY (employer_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      await poolConn.query(`
        CREATE TABLE IF NOT EXISTS applications (
          id INT AUTO_INCREMENT PRIMARY KEY,
          job_id INT NOT NULL,
          seeker_id INT NOT NULL,
          status VARCHAR(100) NOT NULL,
          applied_at VARCHAR(100) NOT NULL,
          notes TEXT,
          FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
          FOREIGN KEY (seeker_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      // Seed default values if tables are empty
      const [userRows]: any = await poolConn.query('SELECT COUNT(*) as count FROM users');
      if (userRows[0].count === 0) {
        console.log('Seeding initial MySQL database tables...');
        // Users
        await poolConn.query('INSERT INTO users (id, email, password, name, role) VALUES (1, "candidate@example.com", "password123", "Alex Johnson", "seeker")');
        await poolConn.query('INSERT INTO users (id, email, password, name, role, company_name, company_desc) VALUES (2, "employer@example.com", "password123", "Sarah Smith", "employer", "TechCorp", "Building the future of developer tools and smart productivity platforms.")');
        
        // Profiles
        await poolConn.query('INSERT INTO profiles (user_id, title, skills, experience, location, resume_text, preferred_type) VALUES (1, "Software Engineer", "React,TypeScript,Node.js,Express,Tailwind CSS,SQL", "Mid", "Remote", "Full-stack developer with 3 years of experience specializing in React frontend development and Node.js APIs. Built scalable interfaces, designed relational schemas, and integrated third-party payment gateways.", "Remote")');
        
        // Jobs
        await poolConn.query(`
          INSERT INTO jobs (id, title, company, description, skills, experience, salary, location, type, employer_id, created_at) VALUES 
          (1, "Frontend React Developer", "TechCorp", "We are looking for a skilled React Developer to join our core product team. You will be building responsive user interfaces, optimizing application performance, and collaborating closely with product designers. Experience with Tailwind CSS and state management is required.", "React,TypeScript,Tailwind CSS,Vite", "Mid", "$90,000 - $110,000", "Remote", "Remote", 2, "${new Date().toISOString()}"),
          (2, "Full Stack Node.js Engineer", "TechCorp", "Join us to build scalable backends, design reliable APIs, and maintain our database schemas. You will work on microservices and ensure our system runs smoothly under high load. Knowledge of SQL databases, Express, and cloud deployments is essential.", "Node.js,Express,SQL,TypeScript", "Mid", "$100,000 - $130,000", "San Francisco, CA", "Full-time", 2, "${new Date().toISOString()}"),
          (3, "Lead Product Designer", "DesignFlow", "Lead a small team of product designers to redefine visual and user experiences across our SaaS products. Must be comfortable creating high-fidelity wireframes, mapping user journeys, and styling with modern responsive patterns.", "Figma,UI/UX,CSS,Product Design", "Lead", "$130,000 - $160,000", "Hybrid / New York", "Full-time", 2, "${new Date().toISOString()}")
        `);

        // Applications
        await poolConn.query(`INSERT INTO applications (id, job_id, seeker_id, status, applied_at, notes) VALUES (1, 1, 1, "Applied", "${new Date().toISOString()}", "Excited about the modern tech stack!")`);
      }

      poolConn.release();
      useMysql = true;
      console.log('MySQL Database setup completed successfully and active!');
    } catch (err: any) {
      console.warn('⚠️ MySQL connection/setup failed. Reverting to local JSON file-based database for preview stability! Details:', err.message);
      useMysql = false;
    }
  }

  if (!useMysql) {
    console.log('📂 Running in sandbox mode with local file database:', DB_FILE_PATH);
    await readJsonDb(); // Ensure initialization
  }
}

// User Operations
export async function getUserByEmail(email: string): Promise<User | null> {
  if (useMysql && mysqlPool) {
    const [rows]: any = await mysqlPool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) return null;
    const u = rows[0];
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role as 'seeker' | 'employer',
      companyName: u.company_name,
      companyDesc: u.company_desc
    };
  } else {
    const db = await readJsonDb();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    return user ? {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as 'seeker' | 'employer',
      companyName: user.companyName,
      companyDesc: user.companyDesc
    } : null;
  }
}

export async function createUser(userData: Omit<User, 'id'> & { password?: string }): Promise<User> {
  const password = userData.password || 'password123';
  if (useMysql && mysqlPool) {
    const [result]: any = await mysqlPool.query(
      'INSERT INTO users (email, password, name, role, company_name, company_desc) VALUES (?, ?, ?, ?, ?, ?)',
      [userData.email, password, userData.name, userData.role, userData.companyName || null, userData.companyDesc || null]
    );
    return {
      id: result.insertId,
      ...userData
    };
  } else {
    const db = await readJsonDb();
    const newId = db.users.reduce((max, u) => Math.max(max, u.id), 0) + 1;
    const newUser = {
      id: newId,
      email: userData.email,
      password,
      name: userData.name,
      role: userData.role,
      companyName: userData.companyName,
      companyDesc: userData.companyDesc
    };
    db.users.push(newUser);
    await writeJsonDb(db);
    return {
      id: newId,
      email: userData.email,
      name: userData.name,
      role: userData.role as 'seeker' | 'employer',
      companyName: userData.companyName,
      companyDesc: userData.companyDesc
    };
  }
}

// Profile Operations
export async function getProfile(userId: number): Promise<SeekerProfile | null> {
  if (useMysql && mysqlPool) {
    const [rows]: any = await mysqlPool.query('SELECT * FROM profiles WHERE user_id = ?', [userId]);
    if (rows.length === 0) return null;
    const p = rows[0];
    return {
      userId: p.user_id,
      title: p.title,
      skills: p.skills ? p.skills.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
      experience: p.experience as 'Entry' | 'Mid' | 'Senior' | 'Lead',
      location: p.location,
      resumeText: p.resume_text,
      preferredType: p.preferred_type as 'Full-time' | 'Part-time' | 'Contract' | 'Remote' | 'Any'
    };
  } else {
    const db = await readJsonDb();
    const profile = db.profiles.find(p => p.userId === userId);
    return profile ? {
      userId: profile.userId,
      title: profile.title,
      skills: profile.skills,
      experience: profile.experience as 'Entry' | 'Mid' | 'Senior' | 'Lead',
      location: profile.location,
      resumeText: profile.resumeText,
      preferredType: profile.preferredType as 'Full-time' | 'Part-time' | 'Contract' | 'Remote' | 'Any'
    } : null;
  }
}

export async function saveProfile(profile: SeekerProfile): Promise<SeekerProfile> {
  if (useMysql && mysqlPool) {
    const skillsStr = profile.skills.join(',');
    // Check if exists
    const [exists]: any = await mysqlPool.query('SELECT 1 FROM profiles WHERE user_id = ?', [profile.userId]);
    if (exists.length > 0) {
      await mysqlPool.query(
        'UPDATE profiles SET title = ?, skills = ?, experience = ?, location = ?, resume_text = ?, preferred_type = ? WHERE user_id = ?',
        [profile.title, skillsStr, profile.experience, profile.location, profile.resumeText, profile.preferredType, profile.userId]
      );
    } else {
      await mysqlPool.query(
        'INSERT INTO profiles (user_id, title, skills, experience, location, resume_text, preferred_type) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [profile.userId, profile.title, skillsStr, profile.experience, profile.location, profile.resumeText, profile.preferredType]
      );
    }
    return profile;
  } else {
    const db = await readJsonDb();
    const idx = db.profiles.findIndex(p => p.userId === profile.userId);
    if (idx >= 0) {
      db.profiles[idx] = { ...profile };
    } else {
      db.profiles.push({ ...profile });
    }
    await writeJsonDb(db);
    return profile;
  }
}

// Job Operations
export async function getJobs(): Promise<Job[]> {
  if (useMysql && mysqlPool) {
    const [rows]: any = await mysqlPool.query('SELECT * FROM jobs ORDER BY id DESC');
    return rows.map((j: any) => ({
      id: j.id,
      title: j.title,
      company: j.company,
      description: j.description,
      skills: j.skills ? j.skills.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
      experience: j.experience as 'Entry' | 'Mid' | 'Senior' | 'Lead' | 'Any',
      salary: j.salary,
      location: j.location,
      type: j.type as 'Full-time' | 'Part-time' | 'Contract' | 'Remote',
      employerId: j.employer_id,
      createdAt: j.created_at
    }));
  } else {
    const db = await readJsonDb();
    return db.jobs.slice().reverse().map((j: any) => ({
      id: j.id,
      title: j.title,
      company: j.company,
      description: j.description,
      skills: j.skills,
      experience: j.experience as 'Entry' | 'Mid' | 'Senior' | 'Lead' | 'Any',
      salary: j.salary,
      location: j.location,
      type: j.type as 'Full-time' | 'Part-time' | 'Contract' | 'Remote',
      employerId: j.employerId,
      createdAt: j.createdAt
    }));
  }
}

export async function createJob(jobData: Omit<Job, 'id' | 'createdAt'>): Promise<Job> {
  const createdAt = new Date().toISOString();
  if (useMysql && mysqlPool) {
    const skillsStr = jobData.skills.join(',');
    const [result]: any = await mysqlPool.query(
      'INSERT INTO jobs (title, company, description, skills, experience, salary, location, type, employer_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [jobData.title, jobData.company, jobData.description, skillsStr, jobData.experience, jobData.salary, jobData.location, jobData.type, jobData.employerId, createdAt]
    );
    return {
      id: result.insertId,
      createdAt,
      ...jobData
    };
  } else {
    const db = await readJsonDb();
    const newId = db.jobs.reduce((max, j) => Math.max(max, j.id), 0) + 1;
    const newJob = {
      id: newId,
      createdAt,
      ...jobData
    };
    db.jobs.push(newJob);
    await writeJsonDb(db);
    return newJob;
  }
}

export async function deleteJob(id: number, employerId: number): Promise<boolean> {
  if (useMysql && mysqlPool) {
    const [result]: any = await mysqlPool.query('DELETE FROM jobs WHERE id = ? AND employer_id = ?', [id, employerId]);
    return result.affectedRows > 0;
  } else {
    const db = await readJsonDb();
    const initialLen = db.jobs.length;
    db.jobs = db.jobs.filter(j => !(j.id === id && j.employerId === employerId));
    if (db.jobs.length < initialLen) {
      await writeJsonDb(db);
      return true;
    }
    return false;
  }
}

// Applications Operations
export async function getApplications(role: 'seeker' | 'employer', userId: number): Promise<Application[]> {
  if (useMysql && mysqlPool) {
    let query = '';
    let params: any[] = [];
    if (role === 'seeker') {
      query = `
        SELECT a.*, j.title as job_title, j.company as job_company, j.skills as job_skills,
               u_emp.name as emp_name, u_seek.name as seeker_name, p.title as seeker_title, p.skills as seeker_skills
        FROM applications a
        JOIN jobs j ON a.job_id = j.id
        JOIN users u_seek ON a.seeker_id = u_seek.id
        JOIN users u_emp ON j.employer_id = u_emp.id
        LEFT JOIN profiles p ON a.seeker_id = p.user_id
        WHERE a.seeker_id = ?
        ORDER BY a.id DESC
      `;
      params = [userId];
    } else {
      query = `
        SELECT a.*, j.title as job_title, j.company as job_company, j.skills as job_skills,
               u_seek.name as seeker_name, p.title as seeker_title, p.skills as seeker_skills
        FROM applications a
        JOIN jobs j ON a.job_id = j.id
        JOIN users u_seek ON a.seeker_id = u_seek.id
        LEFT JOIN profiles p ON a.seeker_id = p.user_id
        WHERE j.employer_id = ?
        ORDER BY a.id DESC
      `;
      params = [userId];
    }

    const [rows]: any = await mysqlPool.query(query, params);
    return rows.map((row: any) => ({
      id: row.id,
      jobId: row.job_id,
      seekerId: row.seeker_id,
      seekerName: row.seeker_name,
      seekerTitle: row.seeker_title || 'Software Professional',
      seekerSkills: row.seeker_skills ? row.seeker_skills.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
      jobTitle: row.job_title,
      company: row.job_company,
      status: row.status,
      appliedAt: row.applied_at,
      notes: row.notes
    }));
  } else {
    const db = await readJsonDb();
    let appsFiltered = [];
    if (role === 'seeker') {
      appsFiltered = db.applications.filter(a => a.seekerId === userId);
    } else {
      const employerJobs = db.jobs.filter(j => j.employerId === userId).map(j => j.id);
      appsFiltered = db.applications.filter(a => employerJobs.includes(a.jobId));
    }

    return appsFiltered.map(app => {
      const job = db.jobs.find(j => j.id === app.jobId);
      const seeker = db.users.find(u => u.id === app.seekerId);
      const profile = db.profiles.find(p => p.userId === app.seekerId);

      return {
        id: app.id,
        jobId: app.jobId,
        seekerId: app.seekerId,
        seekerName: seeker ? seeker.name : 'Unknown Candidate',
        seekerTitle: profile ? profile.title : 'Software Professional',
        seekerSkills: profile ? profile.skills : [],
        jobTitle: job ? job.title : 'Deleted Job',
        company: job ? job.company : 'Unknown Company',
        status: app.status,
        appliedAt: app.appliedAt,
        notes: app.notes
      };
    }).reverse();
  }
}

export async function createApplication(appData: Omit<Application, 'id' | 'seekerName' | 'seekerTitle' | 'seekerSkills' | 'jobTitle' | 'company' | 'appliedAt'>): Promise<Application> {
  const appliedAt = new Date().toISOString();
  if (useMysql && mysqlPool) {
    const [result]: any = await mysqlPool.query(
      'INSERT INTO applications (job_id, seeker_id, status, applied_at, notes) VALUES (?, ?, ?, ?, ?)',
      [appData.jobId, appData.seekerId, appData.status, appliedAt, appData.notes || null]
    );
    const dbApps = await getApplications('seeker', appData.seekerId);
    return dbApps.find(a => a.id === result.insertId) || {
      id: result.insertId,
      appliedAt,
      seekerName: '',
      seekerTitle: '',
      seekerSkills: [],
      jobTitle: '',
      company: '',
      ...appData
    };
  } else {
    const db = await readJsonDb();
    const newId = db.applications.reduce((max, a) => Math.max(max, a.id), 0) + 1;
    const newApp = {
      id: newId,
      jobId: appData.jobId,
      seekerId: appData.seekerId,
      status: appData.status,
      appliedAt,
      notes: appData.notes
    };
    db.applications.push(newApp);
    await writeJsonDb(db);

    const job = db.jobs.find(j => j.id === appData.jobId);
    const seeker = db.users.find(u => u.id === appData.seekerId);
    const profile = db.profiles.find(p => p.userId === appData.seekerId);

    return {
      id: newId,
      jobId: appData.jobId,
      seekerId: appData.seekerId,
      seekerName: seeker ? seeker.name : 'Candidate',
      seekerTitle: profile ? profile.title : 'Software Professional',
      seekerSkills: profile ? profile.skills : [],
      jobTitle: job ? job.title : 'Job',
      company: job ? job.company : 'Company',
      status: appData.status,
      appliedAt,
      notes: appData.notes
    };
  }
}

export async function updateApplicationStatus(id: number, status: Application['status']): Promise<boolean> {
  if (useMysql && mysqlPool) {
    const [result]: any = await mysqlPool.query(
      'UPDATE applications SET status = ? WHERE id = ?',
      [status, id]
    );
    return result.affectedRows > 0;
  } else {
    const db = await readJsonDb();
    const idx = db.applications.findIndex(a => a.id === id);
    if (idx >= 0) {
      db.applications[idx].status = status;
      await writeJsonDb(db);
      return true;
    }
    return false;
  }
}
