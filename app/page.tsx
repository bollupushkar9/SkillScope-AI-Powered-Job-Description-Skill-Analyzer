'use client';

import { useState } from 'react';
import {
  ArrowRight, Award, BarChart3, Brain, CheckCircle2, ChevronDown, Code2, Database,
  FileText, GitCompare, Globe, GraduationCap, Layers, Lightbulb, Lock, Menu,
  MessageSquareText, PenLine, Search, Shield, ShieldCheck, Sparkles, Target,
  TrendingUp, Upload, UserCheck, Users, Wrench, X, Zap,
} from 'lucide-react';
import AnalyzerModal from '@/components/analyzer-modal';

const FAQS = [
  { q: 'What is a Job Description Skill Analyzer?', a: 'It is an AI-powered tool that analyzes job descriptions and identifies the skills, technologies, qualifications, experience, and competencies employers are looking for.' },
  { q: 'Who is it for?', a: "It's designed for job seekers, students, career changers, professionals, recruiters, and anyone who wants to better understand a job posting." },
  { q: 'Can it identify both technical and soft skills?', a: 'Yes. The analyzer can identify technical skills, tools, technologies, certifications, qualifications, and soft skills mentioned or implied by a job description.' },
  { q: 'How can the results help with my resume?', a: 'The results can help you identify relevant keywords and prioritize the skills and experience you should emphasize when tailoring your resume to a specific role.' },
  { q: 'Does it guarantee that I\u2019ll get an interview?', a: 'No. The analyzer is designed to help you better understand job requirements and prepare a more targeted application. Hiring decisions are made by employers.' },
];

const STEPS = [
  { num: '01', icon: FileText, title: 'Paste the Job Description', desc: 'Copy and paste the job posting into the analyzer. Works in 10+ languages.' },
  { num: '02', icon: Zap, title: 'Analyze', desc: 'Our AI processes the job description and identifies relevant skills, requirements, tools, and qualifications.' },
  { num: '03', icon: GitCompare, title: 'Compare Your Resume', desc: 'Upload or paste your resume to get a compatibility score and see your skill gaps.' },
  { num: '04', icon: Target, title: 'Take Action', desc: 'Get learning plans, optimize your resume, generate interview questions, and apply with confidence.' },
];

const FEATURES = [
  { icon: Code2, title: 'Technical Skills', desc: 'Identify programming languages, frameworks, platforms, methodologies, and other technical capabilities required for the role.', color: '#3b82f6' },
  { icon: Wrench, title: 'Tools & Technologies', desc: 'Discover the software, applications, cloud platforms, databases, and other tools mentioned by employers.', color: '#06b6d4' },
  { icon: Users, title: 'Soft Skills', desc: 'Find important interpersonal and professional skills such as communication, leadership, teamwork, problem-solving, and adaptability.', color: '#f97316' },
  { icon: Shield, title: 'Qualifications', desc: 'Extract education requirements, certifications, years of experience, and other qualifications.', color: '#a855f7' },
  { icon: Layers, title: 'Core Competencies', desc: 'Understand the broader capabilities an employer expects from the ideal candidate.', color: '#10b981' },
  { icon: TrendingUp, title: 'Skill Gaps', desc: 'Compare the role\u2019s requirements with your current skill set and discover areas worth developing.', color: '#ef4444' },
  { icon: GitCompare, title: 'Resume Matching', desc: 'Upload or paste your resume and get an instant compatibility score against any job description.', color: '#0f766e' },
  { icon: GraduationCap, title: 'Learning Recommendations', desc: 'Get personalized, prioritized learning plans for the exact skills you\u2019re missing.', color: '#8b5cf6' },
  { icon: PenLine, title: 'Resume Optimization', desc: 'Automated, actionable tips to tailor your resume for each specific role you apply to.', color: '#ec4899' },
  { icon: MessageSquareText, title: 'Interview Prep', desc: 'Generate realistic interview questions based on the skills the job actually requires.', color: '#f59e0b' },
  { icon: UserCheck, title: 'Recruiter Screening', desc: 'A recruiter-oriented view that scores and grades candidates against job requirements at a glance.', color: '#14b8a6' },
  { icon: Award, title: 'Skill Suitability', desc: 'See which skills are must-have, which are worth learning, and which are just a bonus for the role.', color: '#64748b' },
];

const INSIGHTS = [
  { label: 'Must-have skills', desc: 'Skills that appear essential for the position' },
  { label: 'Nice-to-have skills', desc: 'Additional skills that can strengthen your application' },
  { label: 'Technical requirements', desc: 'Tools, technologies, and domain knowledge' },
  { label: 'Soft skills', desc: 'Communication, leadership, teamwork, and other behavioral capabilities' },
  { label: 'Experience requirements', desc: 'Expected years and types of experience' },
  { label: 'Key keywords', desc: 'Important terms to consider in your resume and application' },
];

const BENEFITS = [
  { icon: Zap, title: 'Save Time', desc: 'Analyze a job description in seconds instead of manually extracting requirements.' },
  { icon: Search, title: 'Know What Employers Want', desc: 'Get a structured view of the skills and qualifications behind the job posting.' },
  { icon: Target, title: 'Identify Skill Gaps', desc: "Compare the role's requirements with your current skill set and discover areas worth developing." },
  { icon: CheckCircle2, title: 'Build Better Applications', desc: 'Use the insights to tailor your resume, cover letter, and interview preparation to the specific role.' },
  { icon: Upload, title: 'Resume Upload', desc: 'Upload or paste your resume and get an instant compatibility score with actionable optimization tips.' },
  { icon: Globe, title: 'Multilingual Analysis', desc: 'Analyze job descriptions in English, Spanish, French, German, Portuguese, Chinese, Japanese, and more.' },
  { icon: UserCheck, title: 'Recruiter-Ready Screening', desc: 'A dedicated recruiter view grades and scores candidates against job requirements at a glance.' },
  { icon: MessageSquareText, title: 'Interview Preparation', desc: 'Generate realistic interview questions from the skills the job actually requires.' },
];

export default function Home() {
  const [analyzerOpen, setAnalyzerOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const openAnalyzer = () => setAnalyzerOpen(true);

  return (
    <div className="page">
      <AnalyzerModal open={analyzerOpen} onClose={() => setAnalyzerOpen(false)} />

      {/* NAV */}
      <nav className={`nav ${mobileNav ? 'nav-open' : ''}`}>
        <div className="nav-inner">
          <a href="#" className="nav-brand">
            <span className="nav-logo"><Sparkles size={18} fill="currentColor" /></span>
            <span className="nav-name">Skill<strong>Scope</strong></span>
          </a>
          <div className={`nav-links ${mobileNav ? 'show' : ''}`}>
            <a href="#features" onClick={() => setMobileNav(false)}>Features</a>
            <a href="#insights" onClick={() => setMobileNav(false)}>Insights</a>
            <a href="#how" onClick={() => setMobileNav(false)}>How it works</a>
            <a href="#faq" onClick={() => setMobileNav(false)}>FAQ</a>
            <button className="nav-cta" onClick={() => { setMobileNav(false); openAnalyzer(); }}>
              Analyze a Job <ArrowRight size={15} />
            </button>
          </div>
          <button className="nav-toggle" onClick={() => setMobileNav(!mobileNav)}>
            {mobileNav ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* HERO */}
      <header className="hero">
        <div className="hero-bg" />
        <div className="hero-content">
          <span className="hero-badge"><Sparkles size={13} /> AI-Powered Skill Analysis</span>
          <h1>Find the Skills That <em>Matter</em> in Every Job Description</h1>
          <p className="hero-sub">
            Turn any job description into a clear, actionable skill profile. Our analyzer identifies
            the technical skills, soft skills, tools, technologies, qualifications, and experience
            employers are looking for \u2014 so you know exactly what a role demands.
          </p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={openAnalyzer}>
              <Zap size={17} fill="currentColor" /> Analyze a Job Description <ArrowRight size={18} />
            </button>
            <a href="#how" className="btn-ghost">See how it works</a>
          </div>
          <div className="hero-stats">
            <div><strong>200+</strong><span>Skills tracked</span></div>
            <div><strong>12</strong><span>Skill categories</span></div>
            <div><strong>10+</strong><span>Languages</span></div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-card">
            <div className="hc-head">
              <span className="hc-dot r" /><span className="hc-dot y" /><span className="hc-dot g" />
              <span className="hc-title">analysis_result.txt</span>
            </div>
            <div className="hc-body">
              <div className="hc-line"><span className="hc-tag core">CORE</span><span className="hc-skill">React</span></div>
              <div className="hc-line"><span className="hc-tag core">CORE</span><span className="hc-skill">TypeScript</span></div>
              <div className="hc-line"><span className="hc-tag imp">IMPORTANT</span><span className="hc-skill">Node.js</span></div>
              <div className="hc-line"><span className="hc-tag imp">IMPORTANT</span><span className="hc-skill">GraphQL</span></div>
              <div className="hc-line"><span className="hc-tag bonus">BONUS</span><span className="hc-skill">Tailwind CSS</span></div>
              <div className="hc-line"><span className="hc-tag bonus">BONUS</span><span className="hc-skill">Storybook</span></div>
              <div className="hc-chart">
                <div className="hc-bar"><span>Frontend</span><div><i style={{ width: '85%', background: '#06b6d4' }} /></div></div>
                <div className="hc-bar"><span>Backend</span><div><i style={{ width: '50%', background: '#10b981' }} /></div></div>
                <div className="hc-bar"><span>DevOps</span><div><i style={{ width: '35%', background: '#ef4444' }} /></div></div>
                <div className="hc-bar"><span>Soft Skills</span><div><i style={{ width: '65%', background: '#f97316' }} /></div></div>
              </div>
            </div>
          </div>
          <div className="hero-card-float">
            <span className="hcf-icon"><CheckCircle2 size={18} /></span>
            <div><strong>12 skills detected</strong><span>Across 5 categories</span></div>
          </div>
        </div>
      </header>

      {/* FEATURES */}
      <section id="features" className="section">
        <div className="section-head">
          <span className="eyebrow"><span className="eb-line" />WHAT WE FIND<span className="eb-line" /></span>
          <h2>What Our Skill Analyzer Finds</h2>
          <p>Go beyond keyword matching. Get a structured breakdown of everything a job description demands.</p>
        </div>
        <div className="feature-grid">
          {FEATURES.map((f) => (
            <div className="feature-card" key={f.title}>
              <span className="feature-icon" style={{ background: `${f.color}15`, color: f.color }}>
                <f.icon size={22} />
              </span>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* INSIGHTS */}
      <section id="insights" className="section section-tinted">
        <div className="section-head">
          <span className="eyebrow"><span className="eb-line" />DEEPER UNDERSTANDING<span className="eb-line" /></span>
          <h2>Turn Job Descriptions Into <em>Actionable Insights</em></h2>
          <p>A job description contains more information than a simple list of keywords. Our analyzer helps you understand:</p>
        </div>
        <div className="insight-grid">
          {INSIGHTS.map((item) => (
            <div className="insight-item" key={item.label}>
              <span className="insight-check"><CheckCircle2 size={16} /></span>
              <div><strong>{item.label}</strong><span>{item.desc}</span></div>
            </div>
          ))}
        </div>
      </section>

      {/* WHY USE */}
      <section className="section">
        <div className="section-head">
          <span className="eyebrow"><span className="eb-line" />WHY USE IT<span className="eb-line" /></span>
          <h2>Why Use a Skill Analyzer?</h2>
        </div>
        <div className="benefit-grid">
          {BENEFITS.map((b) => (
            <div className="benefit-card" key={b.title}>
              <span className="benefit-icon"><b.icon size={22} /></span>
              <h3>{b.title}</h3>
              <p>{b.desc}</p>
            </div>
          ))}
        </div>
        <div className="benefit-cta">
          <p>Built for modern job seekers. Whether you\u2019re applying for your first job, changing careers, or targeting your next senior position, understanding the skills behind a job description gives you a clearer path forward.</p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="section section-tinted">
        <div className="section-head">
          <span className="eyebrow"><span className="eb-line" />THE PROCESS<span className="eb-line" /></span>
          <h2>How It Works</h2>
        </div>
        <div className="steps-grid">
          {STEPS.map((step) => (
            <div className="step-card" key={step.num}>
              <span className="step-num">{step.num}</span>
              <span className="step-icon"><step.icon size={22} /></span>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
              {step.num !== '04' && <span className="step-arrow"><ArrowRight size={18} /></span>}
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="section">
        <div className="section-head">
          <span className="eyebrow"><span className="eb-line" />QUESTIONS<span className="eb-line" /></span>
          <h2>Frequently Asked Questions</h2>
        </div>
        <div className="faq-list">
          {FAQS.map((faq, i) => (
            <div className={`faq-item ${openFaq === i ? 'open' : ''}`} key={i}>
              <button className="faq-q" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                <span>{faq.q}</span>
                <ChevronDown size={18} className="faq-chevron" />
              </button>
              <div className="faq-a"><p>{faq.a}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="final-cta">
        <div className="cta-content">
          <span className="eyebrow light"><span className="eb-line light" />READY TO START<span className="eb-line light" /></span>
          <h2>Understand the Job <em>Before You Apply</em></h2>
          <p>Don\u2019t guess what a job description is really asking for. Analyze the skills. Identify the requirements. Apply with confidence.</p>
          <button className="btn-primary btn-large" onClick={openAnalyzer}>
            <Zap size={18} fill="currentColor" /> Start Analyzing a Job Description <ArrowRight size={19} />
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <span className="nav-logo"><Sparkles size={18} fill="currentColor" /></span>
            <span className="nav-name">Skill<strong>Scope</strong></span>
          </div>
          <p>Job Description Skill Analyzer. Find the skills that matter in every job posting.</p>
          <div className="footer-links">
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#faq">FAQ</a>
            <button onClick={openAnalyzer}>Analyze a Job</button>
          </div>
        </div>
        <div className="footer-bottom">
          <span>&copy; 2026 SkillScope. All rights reserved.</span>
          <span className="footer-trust"><Lock size={13} /> Your data stays private</span>
        </div>
      </footer>
    </div>
  );
}
