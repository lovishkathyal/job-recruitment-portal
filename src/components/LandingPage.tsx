import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Brain, 
  Cpu, 
  Briefcase, 
  Users, 
  TrendingUp, 
  ArrowRight, 
  Star, 
  Sun, 
  Moon, 
  Layers, 
  Award, 
  Zap, 
  ShieldCheck,
  Building2,
  LineChart
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LandingPageProps {
  onGetStarted: (role?: 'seeker' | 'employer') => void;
  onExploreDemo: (role: 'seeker' | 'employer') => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export default function LandingPage({ onGetStarted, onExploreDemo, isDark, onToggleTheme }: LandingPageProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Handle pointer tracking for the interactive spotlight glow
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const stats = [
    { value: '98.4%', label: 'ATS Match Precision', icon: Brain, color: 'text-indigo-600 dark:text-cyan-400' },
    { value: '14.8K', label: 'Top-tier Jobs Indexed', icon: Briefcase, color: 'text-violet-600 dark:text-purple-400' },
    { value: '2.4 Days', label: 'Average Time-to-Interview', icon: Zap, color: 'text-amber-500 dark:text-amber-400' },
    { value: '94%', label: 'Retention Success Rate', icon: TrendingUp, color: 'text-emerald-500 dark:text-emerald-400' }
  ];

  const features = [
    {
      title: 'Multidimensional AI Skill Matching',
      description: 'Our proprietary vector alignment parses actual capability depths and experience ratios rather than standard fragile keyword filters.',
      icon: Cpu,
      badge: 'Core Engine'
    },
    {
      title: 'STAR Format Resume Coach',
      description: 'Powered by server-side Gemini intelligence, rewrite unstructured bullets into quantifiable Situation-Task-Action-Result narratives instantly.',
      icon: Sparkles,
      badge: 'AI Coach'
    },
    {
      title: 'Recruiter Match Intelligence',
      description: 'Employers receive ranked recommendation lists mapping exactly why candidates align with positions, supported by detailed qualitative summaries.',
      icon: Users,
      badge: 'Employer Suite'
    },
    {
      title: 'Interactive Sandbox Mirror',
      description: 'Experience both sides of the marketplace. Create a profile as a seeker, switch to recruiter, and watch matches update in real-time.',
      icon: Layers,
      badge: 'Real-time'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Jenkins',
      role: 'VP of Engineering at CloudScale',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
      text: 'ApexTalent AI has completely cut down our screening cycle. Instead of swimming in hundreds of resumes, we receive a highly precise list of 5-10 pre-matched engineers with concrete AI compatibility summaries.',
      rating: 5
    },
    {
      name: 'David Chen',
      role: 'Senior Full Stack Engineer',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120',
      text: 'Using the Resume Coach felt like cheating. It rephrased my past responsibilities into quantified STAR bullet points that immediately unlocked three interviews with high-growth startup partners.',
      rating: 5
    },
    {
      name: 'Elena Rostova',
      role: 'Talent Acquisition Director at FinStream',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=120',
      text: 'The absolute best hiring platform I have encountered in a decade. The interface design is stunningly fast, responsive, and the qualitative AI summaries are incredibly accurate.',
      rating: 5
    }
  ];

  const faqs = [
    {
      question: 'How does the AI match score work?',
      answer: 'Our talent match score operates by processing both job requirements and candidate resumes using semantic representations. It evaluates skills context, years of seniority, and career trajectory to predict alignment, outputting both a quantitative percentage score and clear reasons.'
    },
    {
      question: 'Is there a sandbox demo environment to test both seeker and employer accounts?',
      answer: 'Yes! We built a persistent real-time sandbox widget. You can log in, edit a seeker profile, and use the floating bottom shortcut to instantly switch to the employer view to see exactly how your profile ranks in real-time.'
    },
    {
      question: 'How does the Gemini Resume Coach improve my resume?',
      answer: 'The Coach analyzes your resume content against modern standard criteria (like the Google-pioneered STAR formula). It highlights key missed terms, suggests precise technical keywords, and provides side-by-side rewritten bullets complete with quantifiable impact estimates.'
    }
  ];

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.12 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring", stiffness: 100, damping: 15 }
    }
  };

  return (
    <div className={`min-h-screen relative overflow-x-hidden transition-colors duration-500 font-sans bg-transparent ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
      
      {/* Dynamic Cursor Spotlight Effect */}
      <div 
        className="pointer-events-none fixed inset-0 z-30 transition-opacity duration-300"
        style={{
          background: `radial-gradient(750px circle at ${mousePos.x}px ${mousePos.y}px, ${isDark ? 'rgba(99, 102, 241, 0.09)' : 'rgba(99, 102, 241, 0.04)'}, transparent 80%)`
        }}
      />

      {/* Futuristic Grid Pattern Overlay */}
      <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,rgba(99,102,241,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.04)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(99,102,241,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.02)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Glowing Auroras */}
      <div className="absolute top-0 left-1/4 -translate-x-1/2 -z-10 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-indigo-500/10 to-purple-500/10 dark:from-indigo-500/5 dark:to-purple-500/5 blur-[120px] animate-float pointer-events-none" />
      <div className="absolute top-[60vh] right-0 -z-10 w-[450px] h-[450px] rounded-full bg-cyan-400/10 dark:bg-cyan-500/5 blur-[100px] animate-float-delayed pointer-events-none" />

      {/* Dynamic Nav */}
      <motion.nav 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, type: "spring", stiffness: 80 }}
        className="fixed top-0 left-0 right-0 z-50 bg-white/75 dark:bg-slate-950/75 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/50 transition-all duration-300"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-2.5 cursor-pointer group">
            <div className="h-9 w-9 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center text-white font-extrabold shadow-md shadow-indigo-500/20 group-hover:rotate-12 transition-transform duration-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="font-display font-extrabold text-xl tracking-tight bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-900 dark:from-white dark:via-indigo-200 dark:to-cyan-200 bg-clip-text text-transparent">
              ApexTalent AI
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-cyan-400 transition-colors">Features</a>
            <a href="#stats" className="text-sm font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-cyan-400 transition-colors">Stats</a>
            <a href="#testimonials" className="text-sm font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-cyan-400 transition-colors">Testimonials</a>
            <a href="#faq" className="text-sm font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-cyan-400 transition-colors">FAQ</a>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Toggle Button */}
            <button
              onClick={onToggleTheme}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200/40 dark:border-slate-800 text-slate-700 dark:text-slate-300 transition-all cursor-pointer shadow-sm hover:scale-105 active:scale-95"
              title="Toggle Light/Dark Theme"
            >
              {isDark ? <Sun className="h-4.5 w-4.5 text-amber-400 animate-spin-slow" /> : <Moon className="h-4.5 w-4.5 text-indigo-600" />}
            </button>

            <button
              onClick={() => onGetStarted()}
              className="px-4 py-2 text-xs sm:text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white dark:bg-indigo-500 dark:hover:bg-indigo-600 rounded-xl transition-all duration-300 shadow-md shadow-indigo-500/15 cursor-pointer hover:scale-105 active:scale-95"
            >
              Sign In
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        
        {/* Absolute Floating Physics-style Widget cards */}
        <div className="hidden lg:block absolute left-2 xl:left-8 top-1/3 animate-float opacity-90 pointer-events-none z-10">
          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl p-4.5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-xl max-w-[210px] text-left">
            <div className="flex items-center gap-2 mb-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] font-mono text-indigo-600 dark:text-cyan-400 font-bold uppercase tracking-widest">Vector Alignment</span>
            </div>
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Match score matches exact career trajectories.</p>
            <div className="mt-3 flex items-center justify-between text-[10px] font-semibold text-slate-400 font-mono">
              <span>SCORE</span>
              <span className="text-emerald-500 font-extrabold">98.4% ★</span>
            </div>
          </div>
        </div>

        <div className="hidden lg:block absolute right-2 xl:right-8 top-[45%] animate-float-delayed opacity-90 pointer-events-none z-10">
          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl p-4.5 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-xl max-w-[210px] text-left">
            <div className="flex items-center gap-2 mb-2">
              <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
              <span className="text-[9px] font-mono text-purple-600 dark:text-indigo-400 font-bold uppercase tracking-widest">STAR Feedback</span>
            </div>
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">"Quantified key engineering impact metrics."</p>
            <span className="mt-2.5 inline-block text-[9px] bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 py-0.5 px-2 rounded-md font-bold uppercase">Optimized ✅</span>
          </div>
        </div>

        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 border border-indigo-100/60 dark:border-indigo-900/60 shadow-xs mb-6 tracking-wide uppercase"
        >
          <Sparkles className="h-3.5 w-3.5 text-indigo-500 animate-pulse" />
          Powered by Gemini AI Engine
        </motion.div>

        <motion.h1 
          initial={{ y: 25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight font-display text-slate-900 dark:text-white max-w-4xl mx-auto leading-[1.1]"
        >
          The Autonomous Talent Align Engine for the{' '}
          <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 dark:from-indigo-400 dark:via-purple-400 dark:to-cyan-300 bg-clip-text text-transparent">
            Next Generation
          </span>{' '}
          of Teams
        </motion.h1>

        <motion.p 
          initial={{ y: 25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mt-6 text-base sm:text-lg md:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed"
        >
          Skip standard obsolete keyword screeners. Elevate your potential with a 3D-vectorized capability mapping platform that integrates server-side smart resume coaching.
        </motion.p>

        {/* Dynamic CTA Block with smooth motion */}
        <motion.div 
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button
            onClick={() => onGetStarted()}
            className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white dark:bg-indigo-500 dark:hover:bg-indigo-600 rounded-2xl font-bold transition-all duration-300 shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 hover:-translate-y-1 hover:shadow-2xl active:translate-y-0 cursor-pointer"
          >
            Launch Free Account
            <ArrowRight className="h-5 w-5" />
          </button>

          <div className="flex w-full sm:w-auto gap-2.5">
            <button
              onClick={() => onExploreDemo('seeker')}
              className="flex-1 sm:flex-none px-5 py-4 bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-2xl font-bold transition-all duration-300 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer hover:-translate-y-0.5 active:translate-y-0"
              title="Test the system as candidate Alex Johnson"
            >
              <Users className="h-4.5 w-4.5 text-indigo-500" />
              Candidate Demo
            </button>
            <button
              onClick={() => onExploreDemo('employer')}
              className="flex-1 sm:flex-none px-5 py-4 bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-2xl font-bold transition-all duration-300 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer hover:-translate-y-0.5 active:translate-y-0"
              title="Test the system as recruiter Sarah Smith"
            >
              <Building2 className="h-4.5 w-4.5 text-purple-500" />
              Recruiter Demo
            </button>
          </div>
        </motion.div>

        {/* Mini Badges */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-xs font-semibold text-slate-400 dark:text-slate-500"
        >
          <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-indigo-500" /> Standard GDN & ATS Ready</span>
          <span className="flex items-center gap-1.5"><Award className="h-4 w-4 text-purple-500" /> STAR Formulation Compliant</span>
          <span className="flex items-center gap-1.5"><LineChart className="h-4 w-4 text-cyan-500" /> 140% Application Lift</span>
        </motion.div>
      </section>

      {/* Stats Section with Scroll Animation */}
      <motion.section 
        id="stats"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        className="border-t border-b border-slate-200/50 dark:border-slate-800/50 bg-slate-50/40 dark:bg-slate-950/20 backdrop-blur-sm py-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4">
            {stats.map((st, i) => (
              <motion.div 
                key={i} 
                variants={itemVariants}
                className="text-center p-4 bg-white/40 dark:bg-slate-950/20 backdrop-blur-sm rounded-2xl border border-slate-100 dark:border-slate-900 hover:shadow-lg transition-all duration-300"
              >
                <div className="flex justify-center mb-2">
                  <st.icon className={`h-6 w-6 ${st.color}`} />
                </div>
                <div className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 dark:text-white">{st.value}</div>
                <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 font-medium">{st.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Bento Feature Grid */}
      <section id="features" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">Core Architecture</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 dark:text-white mt-3">
            Engineered to remove visual fluff & focus on match placement.
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base mt-4 leading-relaxed">
            Beautifully designed layout pairings combined with server-side AI parsing that analyzes profiles, matches resume structures, and speeds up interview coordination.
          </p>
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
        >
          {features.map((ft, i) => (
            <motion.div 
              key={i}
              variants={itemVariants}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              className="group p-8 rounded-3xl bg-white/90 dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800/70 shadow-sm hover:shadow-xl hover:border-indigo-200 dark:hover:border-slate-800 backdrop-blur-sm transition-all duration-300 relative overflow-hidden"
            >
              {/* Card Accent */}
              <div className="absolute -right-4 -bottom-4 h-24 w-24 bg-indigo-500/5 dark:bg-cyan-500/5 rounded-full blur-xl group-hover:scale-150 transition-all duration-500" />
              
              <div className="flex items-center justify-between mb-6">
                <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-cyan-400 rounded-2xl group-hover:scale-110 transition-transform">
                  <ft.icon className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-bold tracking-wider uppercase bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-3 py-1 rounded-full">
                  {ft.badge}
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-900 dark:text-white font-display mb-3">
                {ft.title}
              </h3>

              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {ft.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="bg-slate-50/30 dark:bg-slate-950/10 py-24 border-t border-b border-slate-200/50 dark:border-slate-800/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-purple-600 dark:text-purple-400">Praise</span>
            <h2 className="text-3xl font-extrabold font-display text-slate-900 dark:text-white mt-2">Loved by Talent Specialists</h2>
          </div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {testimonials.map((t, i) => (
              <motion.div 
                key={i} 
                variants={itemVariants}
                whileHover={{ y: -4 }}
                className="bg-white/95 dark:bg-slate-900/90 p-6.5 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-xs hover:shadow-md backdrop-blur-sm transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-4">
                    {[...Array(t.rating)].map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed italic mb-6">
                    "{t.text}"
                  </p>
                </div>
                
                <div className="flex items-center gap-3 border-t border-slate-100 dark:border-slate-800 pt-4 mt-auto">
                  <img 
                    src={t.image} 
                    alt={t.name} 
                    className="h-10 w-10 rounded-full object-cover border border-slate-200 dark:border-slate-700" 
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">{t.name}</h4>
                    <p className="text-[10px] text-slate-400">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FAQ Accordions */}
      <section id="faq" className="py-24 max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold font-display text-slate-900 dark:text-white">Frequently Asked Questions</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">Everything you need to know about our smart recommendation algorithms.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div 
              key={i} 
              className="bg-white/90 dark:bg-slate-900/90 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden transition-all duration-300 backdrop-blur-sm"
            >
              <button
                onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                className="w-full text-left p-5 flex items-center justify-between font-semibold font-display text-sm sm:text-base text-slate-800 dark:text-slate-200 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
              >
                <span>{faq.question}</span>
                <span className="text-lg font-bold text-indigo-500 ml-2">
                  {activeFaq === i ? '−' : '+'}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {activeFaq === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed border-t border-slate-150 dark:border-slate-800">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </section>

      {/* High Conversion CTA Card */}
      <section className="pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div 
          whileHover={{ scale: 1.01 }}
          className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-950 text-white rounded-3xl p-8 sm:p-12 md:p-16 text-center relative overflow-hidden shadow-2xl"
        >
          {/* Abstract backdrop glow elements */}
          <div className="absolute top-0 right-0 h-48 w-48 bg-purple-500/15 rounded-full blur-[100px]" />
          <div className="absolute bottom-0 left-0 h-48 w-48 bg-cyan-500/15 rounded-full blur-[100px]" />

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight font-display text-white max-w-2xl mx-auto">
            Ready to find your perfect job vector alignment?
          </h2>

          <p className="mt-4 text-xs sm:text-sm md:text-base text-slate-400 max-w-lg mx-auto">
            Join thousands of modern engineers and top recruitment teams today. No credit cards, instant sandbox demonstration access.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
            <button
              onClick={() => onGetStarted()}
              className="w-full sm:w-auto px-8 py-4 bg-white text-slate-950 hover:bg-slate-50 rounded-xl font-bold transition-all duration-300 shadow-lg flex items-center justify-center gap-1.5 hover:scale-105 cursor-pointer"
            >
              Get Started Now
              <ArrowRight className="h-4.5 w-4.5 text-indigo-600" />
            </button>
            
            <button
              onClick={() => onExploreDemo('seeker')}
              className="w-full sm:w-auto px-6 py-4 bg-transparent border border-slate-700 text-slate-300 hover:text-white hover:bg-white/5 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-1 hover:scale-105 cursor-pointer"
            >
              Test Seeker Sandbox
            </button>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/50 dark:border-slate-800/50 py-12 text-center text-xs text-slate-400 dark:text-slate-500">
        <p className="mb-2">© 2026 ApexTalent AI Platform. Built with full-stack dual databases & Gemini Resume Coach.</p>
        <p className="font-mono text-[10px]">Dual Persistence Engine Active: localStorage & mock db.json</p>
      </footer>

    </div>
  );
}
