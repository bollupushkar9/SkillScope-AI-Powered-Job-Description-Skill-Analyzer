'use client';

import { useMemo, useState, type ElementType, type ChangeEvent } from 'react';
import {
  AlertCircle, ArrowRight, Award, BarChart3, BookOpen, Brain, Check, CheckCircle2,
  Cloud, Code2, Database, Download, FileText, Flame, GitCompare, GraduationCap,
  Globe, Layout, Lightbulb, Link2, Loader2, Lock, MessageSquareText, PenLine,
  Plus, RefreshCw, Search, Server, ShieldCheck, Sparkles, Target, TrendingUp,
  Upload, Users, UserCheck, Workflow, Wrench, X, Zap,
} from 'lucide-react';
import {
  analyzeJobDescription, assessCandidate, compareResume, extractJobTitle,
  generateInterviewQuestions, getLanguageName, getLearningRecommendations,
  getResumeOptimizations, getSkillSuitability,
  type AnalysisResult, type AnalyzedSkill, type CandidateAssessment,
  type InterviewQuestion, type LearningRecommendation, type ResumeComparison,
  type ResumeOptimization, type SkillImportance, type SkillSuitability,
} from '@/lib/analyzer';
import { CATEGORY_COLORS, CATEGORY_ICONS, type SkillCategory } from '@/lib/skill-database';
import { supabase } from '@/lib/supabase';

const SAMPLE_DESCRIPTION = `Senior Frontend Engineer

We are looking for a Senior Frontend Engineer to join our product team and build delightful, accessible experiences used by millions of people.

Requirements
• 5+ years of experience building production web applications
• Expert knowledge of JavaScript, TypeScript, React, and Next.js
• Strong experience with HTML5, CSS3, responsive design, and accessibility (WCAG)
• Experience with REST APIs, GraphQL, and state management using Redux
• Comfortable writing unit tests and end-to-end tests with Jest and Playwright
• Proficiency with Git, GitHub, and CI/CD pipelines
• Familiarity with AWS, Docker, and PostgreSQL
• Excellent communication and collaboration skills

Nice to have
• Experience with Tailwind CSS and Storybook
• Familiarity with Figma and design systems
• Experience mentoring other engineers`;

const SAMPLE_RESUME = `Jane Doe
Frontend Engineer

Summary
Frontend engineer with 5 years of experience building accessible, performant web applications. Passionate about clean code, great user experiences, and mentoring.

Technical Skills
JavaScript, TypeScript, React, Next.js, HTML5, CSS3, Tailwind CSS, Redux, GraphQL, REST API, Git, GitHub, Jest, Playwright, Storybook, Figma

Experience
Frontend Engineer, Acme Corp (2022-2025)
- Built and maintained React and Next.js applications serving 2M+ users
- Led migration to TypeScript across the frontend codebase
- Established accessibility (WCAG) standards and component testing with Jest and Playwright
- Mentored 3 junior engineers

Software Developer, TechStart (2020-2022)
- Developed responsive interfaces with HTML5, CSS3, and JavaScript
- Collaborated with designers using Figma
- Implemented state management with Redux

Education
B.S. in Computer Science, State University`;

type MatchStatus = 'have' | 'learning' | 'gap';
type ResultTab = 'skills' | 'resume' | 'learning' | 'optimize' | 'interview' | 'recruiter' | 'suitability';

const iconMap: Record<string, ElementType> = {
  Code2, Layout, Server, Database, Cloud, Brain, Smartphone: Target,
  ShieldCheck, Wrench, Users, Workflow, Lock,
};

function CategoryIcon({ category, size = 16 }: { category: SkillCategory; size?: number }) {
  const Icon = iconMap[CATEGORY_ICONS[category]] ?? Code2;
  return <Icon size={size} strokeWidth={2.1} />;
}

function ProgressRing({ value, size = 110, stroke = 9, color = '#0f766e' }: { value: number; size?: number; stroke?: number; color?: string }) {
  const radius = (size - stroke) / 2;
  const circumference = radius * 2 * Math.PI;
  const dash = Math.max(0, Math.min(100, value)) / 100 * circumference;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle className="ring-track" strokeWidth={stroke} fill="transparent" r={radius} cx={size / 2} cy={size / 2} />
        <circle stroke={color} strokeWidth={stroke} fill="transparent" strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference - dash}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`} r={radius} cx={size / 2} cy={size / 2} />
      </svg>
      <div className="ring-label"><strong>{Math.round(value)}%</strong><span>match</span></div>
    </div>
  );
}

function MiniBarChart({ result }: { result: AnalysisResult }) {
  const max = Math.max(...result.categories.map((c) => c.count), 1);
  return (
    <div className="mini-chart">
      {result.categories.slice(0, 8).map((cat) => (
        <div className="mini-bar-row" key={cat.category}>
          <div className="mini-bar-label">
            <span className="cat-dot" style={{ background: cat.color }} />
            <span>{cat.category}</span><b>{cat.count}</b>
          </div>
          <div className="mini-bar-track">
            <div className="mini-bar-fill" style={{ width: `${cat.count / max * 100}%`, background: cat.color }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function ImportancePill({ importance }: { importance: SkillImportance }) {
  const cfg = { Core: { cls: 'core', Icon: Flame }, Important: { cls: 'important', Icon: Target }, Bonus: { cls: 'bonus', Icon: Sparkles } }[importance];
  return <span className={`imp-pill ${cfg.cls}`}><cfg.Icon size={11} />{importance}</span>;
}

function SkillRow({ skill, status, onStatus }: { skill: AnalyzedSkill; status: MatchStatus; onStatus: (s: MatchStatus) => void }) {
  return (
    <div className={`skill-row ${status !== 'gap' ? `is-${status}` : ''}`}>
      <div className="skill-main">
        <div className="skill-name-line">
          <span className="skill-icon" style={{ background: CATEGORY_COLORS[skill.category] }}><CategoryIcon category={skill.category} size={13} /></span>
          <strong>{skill.name}</strong><ImportancePill importance={skill.importance} />
        </div>
        <p>{skill.evidence}</p>
      </div>
      <div className="skill-actions">
        <button className={status === 'have' ? 'act-have' : ''} onClick={() => onStatus(status === 'have' ? 'gap' : 'have')}><Check size={13} /> Have it</button>
        <button className={status === 'learning' ? 'act-learn' : ''} onClick={() => onStatus(status === 'learning' ? 'gap' : 'learning')}><BookOpen size={13} /> Learning</button>
      </div>
    </div>
  );
}

const TABS: { id: ResultTab; label: string; Icon: ElementType }[] = [
  { id: 'skills', label: 'Skills breakdown', Icon: BarChart3 },
  { id: 'resume', label: 'Resume comparison', Icon: GitCompare },
  { id: 'learning', label: 'Learning plan', Icon: GraduationCap },
  { id: 'optimize', label: 'Resume optimizer', Icon: PenLine },
  { id: 'interview', label: 'Interview prep', Icon: MessageSquareText },
  { id: 'recruiter', label: 'Recruiter screening', Icon: UserCheck },
  { id: 'suitability', label: 'Skill suitability', Icon: Award },
];

export default function AnalyzerModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [description, setDescription] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [jobTitle, setJobTitle] = useState('');
  const [activeCategory, setActiveCategory] = useState<SkillCategory | 'All'>('All');
  const [skillStatuses, setSkillStatuses] = useState<Record<string, MatchStatus>>({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [notice, setNotice] = useState('');
  const [activeTab, setActiveTab] = useState<ResultTab>('skills');
  const [resumeText, setResumeText] = useState('');
  const [comparison, setComparison] = useState<ResumeComparison | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [resumeNotice, setResumeNotice] = useState('');
  const [resumeFileName, setResumeFileName] = useState('');
  const [portalUrl, setPortalUrl] = useState('');
  const [isFetching, setIsFetching] = useState(false);

  const filteredSkills = useMemo(() => result?.skills.filter((s) => activeCategory === 'All' || s.category === activeCategory) ?? [], [result, activeCategory]);
  const haveCount = result?.skills.filter((s) => skillStatuses[s.name] === 'have').length ?? 0;
  const learningCount = result?.skills.filter((s) => skillStatuses[s.name] === 'learning').length ?? 0;
  const matchPercent = result && result.totalSkills > 0 ? (haveCount + learningCount * 0.5) / result.totalSkills * 100 : 0;

  const learningRecs = useMemo(() => comparison ? getLearningRecommendations(comparison) : [], [comparison]);
  const optimizations = useMemo(() => comparison && result ? getResumeOptimizations(comparison, result) : [], [comparison, result]);
  const interviewQs = useMemo(() => result ? generateInterviewQuestions(result) : [], [result]);
  const assessments = useMemo(() => result && comparison ? assessCandidate(result, resumeText) : [], [result, comparison, resumeText]);
  const suitability = useMemo(() => result ? getSkillSuitability(result) : [], [result]);

  const runAnalysis = () => {
    if (!description.trim()) { setNotice('Paste a job description to start the analysis.'); return; }
    setIsAnalyzing(true); setNotice('');
    setTimeout(() => {
      const r = analyzeJobDescription(description);
      setResult(r); setJobTitle(extractJobTitle(description));
      setSkillStatuses(Object.fromEntries(r.skills.map((s) => [s.name, 'gap'])));
      setActiveCategory('All'); setIsAnalyzing(false);
    }, 550);
  };

  const saveAnalysis = async () => {
    if (!result || !supabase) { setNotice('Analysis complete. Saving is unavailable in this preview.'); return; }
    const { error } = await supabase.from('analyses').insert({
      job_title: jobTitle || 'Untitled job description', job_description: description,
      skills: result.skills, categories: result.categories, total_skills: result.totalSkills,
    });
    setNotice(error ? 'Could not save this analysis. Please try again.' : 'Analysis saved to your history.');
  };

  const useSample = () => { setDescription(SAMPLE_DESCRIPTION); setNotice('Sample loaded. Run the analyzer when you\u2019re ready.'); };
  const clearAll = () => {
    setDescription(''); setResult(null); setJobTitle(''); setNotice(''); setSkillStatuses({});
    setActiveTab('skills'); setResumeText(''); setComparison(null); setResumeNotice(''); setResumeFileName(''); setPortalUrl('');
  };
  const updateStatus = (name: string, status: MatchStatus) => setSkillStatuses((c) => ({ ...c, [name]: status }));

  const runComparison = () => {
    if (!result) return;
    if (!resumeText.trim()) { setResumeNotice('Paste or upload your resume to compare against the job.'); return; }
    setIsComparing(true); setResumeNotice('');
    setTimeout(() => {
      const cmp = compareResume(result, resumeText);
      setComparison(cmp); setIsComparing(false);
    }, 550);
  };

  const fetchFromUrl = async () => {
    if (!portalUrl.trim()) { setNotice('Paste a job posting URL to fetch it.'); return; }
    setIsFetching(true); setNotice('');
    try {
      const apiUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/fetch-job-posting`;
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}` },
        body: JSON.stringify({ url: portalUrl }),
      });
      const data = await res.json();
      if (!res.ok) { setNotice(data.error || 'Could not fetch this URL. Try pasting the text instead.'); return; }
      setDescription(data.text);
      if (data.title) setJobTitle(data.title);
      setNotice('Job description fetched. Run the analyzer when you\u2019re ready.');
    } catch {
      setNotice('Could not fetch this URL. Try pasting the text instead.');
    } finally {
      setIsFetching(false);
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setResumeFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result ?? '');
      setResumeText(text);
      setResumeNotice(`Loaded ${file.name}. Click Compare to analyze.`);
    };
    reader.onerror = () => setResumeNotice('Could not read this file. Try pasting the text instead.');
    reader.readAsText(file);
  };

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-header-left">
            <span className="modal-kicker"><Sparkles size={14} /> SKILL ANALYZER</span>
            <h2>{result ? jobTitle : 'Analyze a Job Description'}</h2>
            <span className="modal-sub">
              {result ? `${description.trim().split(/\s+/).filter(Boolean).length} words \u00b7 ${getLanguageName(result.language)} \u00b7 ${result.estimatedLevel} level` : 'Paste a job posting to extract its skills'}
            </span>
          </div>
          <div className="modal-header-actions">
            {result && <button className="modal-act" onClick={saveAnalysis}><CheckCircle2 size={14} /> Save</button>}
            {result && <button className="modal-act" onClick={clearAll}><RefreshCw size={14} /> New</button>}
            <button className="modal-close" onClick={onClose}><X size={20} /></button>
          </div>
        </div>

        {notice && <div className={`modal-notice ${notice.includes('saved') ? 'success' : ''}`}>{notice.includes('saved') ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}{notice}</div>}

        <div className="modal-body">
          {!result ? (
            <div className="modal-input-area">
              <div className="url-import-bar">
                <div className="url-input-wrap">
                  <Link2 size={15} />
                  <input type="url" value={portalUrl} onChange={(e) => setPortalUrl(e.target.value)} placeholder="Paste a job posting URL (LinkedIn, Indeed, Greenhouse, Lever\u2026)" />
                </div>
                <button className="url-fetch-btn" onClick={fetchFromUrl} disabled={isFetching}>
                  {isFetching ? <><Loader2 size={14} className="spin" /> Fetching\u2026</> : <><Globe size={14} /> Fetch</>}
                </button>
              </div>
              <div className="url-divider"><span>or paste manually</span></div>
              <div className="modal-composer">
                <div className="composer-bar">
                  <span><FileText size={14} /> Job description</span>
                  <button onClick={useSample}><Sparkles size={13} /> Use sample</button>
                </div>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Paste the full job description here\u2026" />
                <div className="composer-foot">
                  <span>{description.length > 0 ? `${description.trim().split(/\s+/).filter(Boolean).length} words` : 'Supports plain text \u00b7 any language'}</span>
                  <div>
                    <button className="composer-clear" onClick={() => setDescription('')} disabled={!description}><RefreshCw size={13} /> Clear</button>
                    <button className="composer-analyze" onClick={runAnalysis} disabled={isAnalyzing}>
                      {isAnalyzing ? <><RefreshCw size={14} className="spin" /> Analyzing\u2026</> : <><Zap size={14} fill="currentColor" /> Analyze skills <ArrowRight size={15} /></>}
                    </button>
                  </div>
                </div>
              </div>
              <div className="modal-trust">
                <span><CheckCircle2 size={14} /> No account required</span>
                <span><Lock size={13} /> Your text stays private</span>
                <span><TrendingUp size={13} /> Multilingual support</span>
              </div>
            </div>
          ) : (
            <div className="modal-results">
              <div className="result-tabs">
                {TABS.map((tab) => (
                  <button key={tab.id} className={activeTab === tab.id ? 'active' : ''} onClick={() => setActiveTab(tab.id)}>
                    <tab.Icon size={15} /> {tab.label}
                  </button>
                ))}
              </div>

              {activeTab === 'skills' && (
                <>
                  <div className="modal-metrics">
                    <div className="mm-card mm-primary">
                      <div className="mm-top"><span className="mm-icon blue"><Code2 size={17} /></span><span className="mm-label">SKILLS</span></div>
                      <div className="mm-value">{result.totalSkills}</div>
                      <div className="mm-cap"><TrendingUp size={12} /> {result.categories.length} categories</div>
                    </div>
                    <div className="mm-card">
                      <div className="mm-top"><span className="mm-icon orange"><Flame size={17} /></span><span className="mm-label">CORE</span></div>
                      <div className="mm-value">{result.coreSkills}</div>
                      <div className="mm-cap">Must-have skills</div>
                    </div>
                    <div className="mm-card">
                      <div className="mm-top"><span className="mm-icon green"><Target size={17} /></span><span className="mm-label">LEVEL</span></div>
                      <div className="mm-value mm-text">{result.estimatedLevel}</div>
                      <div className="mm-cap">Experience tier</div>
                    </div>
                    <div className="mm-card">
                      <div className="mm-top"><span className="mm-icon teal"><BarChart3 size={17} /></span><span className="mm-label">TOP CAT</span></div>
                      <div className="mm-value mm-text">{result.topCategory ?? '\u2014'}</div>
                      <div className="mm-cap">Highest concentration</div>
                    </div>
                  </div>
                  <div className="modal-panels">
                    <div className="modal-panel">
                      <div className="mp-head"><h3>Skill landscape</h3><p>Where this role focuses</p></div>
                      {result.categories.length > 0 ? <MiniBarChart result={result} /> : <div className="modal-empty"><Search size={20} /><strong>No skills detected</strong></div>}
                    </div>
                    <div className="modal-panel">
                      <div className="mp-head"><h3>Skill match</h3><p>Mark what you know</p></div>
                      <div className="mp-match">
                        <ProgressRing value={matchPercent} />
                        <div className="mp-match-copy">
                          <strong>{haveCount + learningCount}/{result.totalSkills} reviewed</strong>
                          <p><span className="ld have" />{haveCount} have <span className="ld learning" />{learningCount} learning</p>
                          <span className="mp-hint">Use the list below to map gaps.</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="modal-skills">
                    <div className="ms-head"><h3>What they\u2019re looking for</h3><span>{filteredSkills.length} skills</span></div>
                    <div className="ms-tabs">
                      <button className={activeCategory === 'All' ? 'active' : ''} onClick={() => setActiveCategory('All')}>All <span>{result.totalSkills}</span></button>
                      {result.categories.map((cat) => (
                        <button key={cat.category} className={activeCategory === cat.category ? 'active' : ''} onClick={() => setActiveCategory(cat.category)}>
                          <i style={{ background: cat.color }} />{cat.category}<b>{cat.count}</b>
                        </button>
                      ))}
                    </div>
                    <div className="ms-list">
                      {filteredSkills.map((skill) => (
                        <SkillRow key={skill.name} skill={skill} status={skillStatuses[skill.name] ?? 'gap'} onStatus={(s) => updateStatus(skill.name, s)} />
                      ))}
                      {filteredSkills.length === 0 && <div className="modal-empty"><Search size={20} /><strong>No skills in this category</strong></div>}
                    </div>
                    <div className="ms-foot">
                      <span><Lightbulb size={14} /> Mark your skills to see your match.</span>
                      <button onClick={() => window.print()}><Download size={14} /> Export</button>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'resume' && (
                <ResumeComparisonPanel
                  resumeText={resumeText} setResumeText={setResumeText} comparison={comparison}
                  isComparing={isComparing} runComparison={runComparison} notice={resumeNotice}
                  clearResume={() => { setResumeText(''); setComparison(null); setResumeNotice(''); setResumeFileName(''); }}
                  onFileUpload={handleFileUpload} resumeFileName={resumeFileName}
                />
              )}

              {activeTab === 'learning' && (
                <LearningPanel recs={learningRecs} hasComparison={!!comparison} onGoCompare={() => setActiveTab('resume')} />
              )}

              {activeTab === 'optimize' && (
                <OptimizePanel tips={optimizations} hasComparison={!!comparison} onGoCompare={() => setActiveTab('resume')} />
              )}

              {activeTab === 'interview' && <InterviewPanel questions={interviewQs} />}

              {activeTab === 'recruiter' && (
                <RecruiterPanel assessments={assessments} comparison={comparison} onGoCompare={() => setActiveTab('resume')} />
              )}

              {activeTab === 'suitability' && <SuitabilityPanel items={suitability} />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ===== RESUME COMPARISON PANEL ===== */
function ResumeComparisonPanel({
  resumeText, setResumeText, comparison, isComparing, runComparison, notice, clearResume, onFileUpload, resumeFileName,
}: {
  resumeText: string; setResumeText: (v: string) => void; comparison: ResumeComparison | null;
  isComparing: boolean; runComparison: () => void; notice: string; clearResume: () => void;
  onFileUpload: (e: ChangeEvent<HTMLInputElement>) => void; resumeFileName: string;
}) {
  return (
    <div className="resume-panel">
      <div className="resume-intro">
        <span className="resume-intro-icon"><GitCompare size={20} /></span>
        <div>
          <h3>Compare your resume with the job</h3>
          <p>Paste or upload your resume to instantly see which required skills you have, which are missing, and your compatibility score.</p>
        </div>
      </div>
      {!comparison ? (
        <div className="resume-composer">
          <div className="composer-bar">
            <span><FileText size={14} /> Your resume</span>
            <button onClick={() => setResumeText(SAMPLE_RESUME)}><Sparkles size={13} /> Use sample</button>
          </div>
          <div className="upload-zone">
            <Upload size={18} />
            <span>Upload a .txt file</span>
            <input type="file" accept=".txt,.text,.md" onChange={onFileUpload} />
          </div>
          {resumeFileName && <div className="upload-name"><FileText size={13} /> {resumeFileName}</div>}
          <textarea value={resumeText} onChange={(e) => setResumeText(e.target.value)} placeholder="Paste your resume text here\u2026" />
          <div className="composer-foot">
            <span>{resumeText.length > 0 ? `${resumeText.trim().split(/\s+/).filter(Boolean).length} words` : 'Supports plain text'}</span>
            <div>
              <button className="composer-clear" onClick={clearResume} disabled={!resumeText}><RefreshCw size={13} /> Clear</button>
              <button className="composer-analyze" onClick={runComparison} disabled={isComparing}>
                {isComparing ? <><RefreshCw size={14} className="spin" /> Comparing\u2026</> : <><GitCompare size={14} /> Compare resume <ArrowRight size={15} /></>}
              </button>
            </div>
          </div>
          {notice && <div className="modal-notice" style={{ borderRadius: 8, margin: '12px 0 0', borderBottom: '0' }}><AlertCircle size={15} />{notice}</div>}
        </div>
      ) : (
        <div className="resume-results">
          <div className="resume-overview">
            <div className="resume-match-ring"><ProgressRing value={comparison.matchPercent} size={130} stroke={11} /></div>
            <div className="resume-summary">
              <div className="grade-badge" data-grade={comparison.grade}>Grade {comparison.grade}</div>
              <h4>{Math.round(comparison.matchPercent)}% skill match \u00b7 {comparison.compatibilityScore} compatibility score</h4>
              <p>You match <strong>{comparison.matchedCount}</strong> of the <strong>{comparison.matchedCount + comparison.missingCount}</strong> skills this job requires.</p>
              <div className="resume-pills">
                <span className="rp matched"><CheckCircle2 size={13} /> {comparison.matchedCount} matched</span>
                <span className="rp missing"><Target size={13} /> {comparison.missingCount} missing</span>
                <span className="rp extra"><Plus size={13} /> {comparison.additionalCount} extra</span>
              </div>
              <div className="compat-bars">
                <div className="cb-row"><span>Core</span><div className="cb-track"><i style={{ width: `${comparison.coreMatchPercent}%`, background: '#0f766e' }} /></div><b>{comparison.coreMatched}/{comparison.coreMatched + comparison.coreMissing}</b></div>
                <div className="cb-row"><span>Important</span><div className="cb-track"><i style={{ width: `${result_pct(comparison.importantMatched, comparison.importantMatched + comparison.missing.filter(s => s.importance === 'Important').length)}%`, background: '#f59e0b' }} /></div><b>{comparison.importantMatched}</b></div>
                <div className="cb-row"><span>Bonus</span><div className="cb-track"><i style={{ width: `${result_pct(comparison.bonusMatched, comparison.bonusMatched + comparison.missing.filter(s => s.importance === 'Bonus').length)}%`, background: '#8b5cf6' }} /></div><b>{comparison.bonusMatched}</b></div>
              </div>
              {comparison.coreMissing > 0 && <div className="core-warning"><AlertCircle size={14} /> {comparison.coreMissing} of {comparison.coreMatched + comparison.coreMissing} core skills are missing from your resume.</div>}
              {comparison.coreMissing === 0 && comparison.coreMatched > 0 && <div className="core-ok"><CheckCircle2 size={14} /> All core skills are covered in your resume.</div>}
            </div>
          </div>
          <div className="resume-cols">
            <div className="resume-col">
              <div className="rc-head matched-head"><span><CheckCircle2 size={16} /> Matched skills</span><b>{comparison.matchedCount}</b></div>
              <div className="rc-list">
                {comparison.matched.length === 0 ? <div className="rc-empty">No matching skills found.</div>
                  : comparison.matched.map((skill) => (
                    <div className="rc-item matched" key={skill.name}>
                      <span className="rc-icon" style={{ background: CATEGORY_COLORS[skill.category] }}><CategoryIcon category={skill.category} size={12} /></span>
                      <strong>{skill.name}</strong><ImportancePill importance={skill.importance} /><CheckCircle2 size={15} className="rc-check" />
                    </div>
                  ))}
              </div>
            </div>
            <div className="resume-col">
              <div className="rc-head missing-head"><span><Target size={16} /> Missing skills</span><b>{comparison.missingCount}</b></div>
              <div className="rc-list">
                {comparison.missing.length === 0 ? <div className="rc-empty">No missing skills \u2014 you\u2019re fully covered!</div>
                  : comparison.missing.map((skill) => (
                    <div className="rc-item missing" key={skill.name}>
                      <span className="rc-icon" style={{ background: CATEGORY_COLORS[skill.category] }}><CategoryIcon category={skill.category} size={12} /></span>
                      <strong>{skill.name}</strong><ImportancePill importance={skill.importance} /><X size={14} className="rc-x" />
                    </div>
                  ))}
              </div>
            </div>
            <div className="resume-col">
              <div className="rc-head extra-head"><span><Plus size={16} /> Extra skills you bring</span><b>{comparison.additionalCount}</b></div>
              <div className="rc-list">
                {comparison.additional.length === 0 ? <div className="rc-empty">No additional skills detected.</div>
                  : comparison.additional.map((skill) => (
                    <div className="rc-item extra" key={skill.name}>
                      <span className="rc-icon" style={{ background: CATEGORY_COLORS[skill.category] }}><CategoryIcon category={skill.category} size={12} /></span>
                      <strong>{skill.name}</strong><ImportancePill importance={skill.importance} /><Sparkles size={14} className="rc-star" />
                    </div>
                  ))}
              </div>
            </div>
          </div>
          <div className="resume-actions">
            <button className="modal-act" onClick={clearResume}><RefreshCw size={14} /> Compare a new resume</button>
            <button className="modal-act" onClick={() => window.print()}><Download size={14} /> Export comparison</button>
          </div>
        </div>
      )}
    </div>
  );
}

function result_pct(matched: number, total: number): number { return total > 0 ? matched / total * 100 : 0; }

/* ===== LEARNING PANEL ===== */
function LearningPanel({ recs, hasComparison, onGoCompare }: { recs: LearningRecommendation[]; hasComparison: boolean; onGoCompare: () => void }) {
  if (!hasComparison) return <EmptyTab icon={GitCompare} title="Compare your resume first" desc="Run a resume comparison to get personalized learning recommendations for your skill gaps." cta="Go to resume comparison" onCta={onGoCompare} />;
  if (recs.length === 0) return <div className="tab-empty-state"><CheckCircle2 size={32} /><h3>No learning recommendations</h3><p>Your resume covers all the skills this job requires. You\u2019re fully matched!</p></div>;
  return (
    <div className="learning-panel">
      <div className="tab-intro"><span className="tab-intro-icon"><GraduationCap size={20} /></span><div><h3>Personalized learning recommendations</h3><p>Based on your skill gaps, here\u2019s what to learn next \u2014 prioritized by importance.</p></div></div>
      <div className="learning-list">
        {recs.map((rec) => (
          <div className={`learning-card priority-${rec.priority.toLowerCase()}`} key={rec.skill}>
            <div className="lc-head">
              <span className="lc-icon" style={{ background: CATEGORY_COLORS[rec.category] }}><CategoryIcon category={rec.category} size={14} /></span>
              <strong>{rec.skill}</strong>
              <span className={`priority-badge ${rec.priority.toLowerCase()}`}>{rec.priority} priority</span>
            </div>
            <p className="lc-reason">{rec.reason}</p>
            <div className="lc-resources">
              {rec.resources.map((r) => (
                <span className="lc-resource" key={r.label}><BookOpen size={12} /> <b>{r.type}:</b> {r.label}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ===== OPTIMIZE PANEL ===== */
function OptimizePanel({ tips, hasComparison, onGoCompare }: { tips: ResumeOptimization[]; hasComparison: boolean; onGoCompare: () => void }) {
  if (!hasComparison) return <EmptyTab icon={GitCompare} title="Compare your resume first" desc="Run a resume comparison to get automated resume optimization tips tailored to this job." cta="Go to resume comparison" onCta={onGoCompare} />;
  return (
    <div className="optimize-panel">
      <div className="tab-intro"><span className="tab-intro-icon"><PenLine size={20} /></span><div><h3>Automated resume optimization</h3><p>Specific, actionable tips to tailor your resume for this exact role.</p></div></div>
      <div className="optimize-list">
        {tips.map((tip, i) => (
          <div className="optimize-card" key={i}>
            <span className={`oc-type ${tip.type}`}><Lightbulb size={15} /></span>
            <div><strong>{tip.tip}</strong><p>{tip.detail}</p></div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ===== INTERVIEW PANEL ===== */
function InterviewPanel({ questions }: { questions: InterviewQuestion[] }) {
  const typeColors: Record<string, string> = { Technical: '#3b82f6', Behavioral: '#f97316', Situational: '#a855f7', Experience: '#10b981' };
  const diffColors: Record<string, string> = { Basic: '#10b981', Intermediate: '#f59e0b', Advanced: '#ef4444' };
  return (
    <div className="interview-panel">
      <div className="tab-intro"><span className="tab-intro-icon"><MessageSquareText size={20} /></span><div><h3>Interview question generation</h3><p>Practice questions generated from the skills this role requires. Use these to prepare.</p></div></div>
      <div className="interview-list">
        {questions.map((q, i) => (
          <div className="interview-card" key={i}>
            <span className="iq-num">{String(i + 1).padStart(2, '0')}</span>
            <div className="iq-body">
              <p>{q.question}</p>
              <div className="iq-tags">
                <span className="iq-tag" style={{ background: `${typeColors[q.type]}15`, color: typeColors[q.type] }}>{q.type}</span>
                <span className="iq-tag" style={{ background: `${diffColors[q.difficulty]}15`, color: diffColors[q.difficulty] }}>{q.difficulty}</span>
                {q.skill !== 'General' && <span className="iq-tag muted">{q.skill}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ===== RECRUITER PANEL ===== */
function RecruiterPanel({ assessments, comparison, onGoCompare }: { assessments: CandidateAssessment[]; comparison: ResumeComparison | null; onGoCompare: () => void }) {
  if (!comparison) return <EmptyTab icon={GitCompare} title="Compare a resume first" desc="Upload or paste a candidate\u2019s resume and run a comparison to access the recruiter screening view." cta="Go to resume comparison" onCta={onGoCompare} />;
  const matched = assessments.filter((a) => a.status === 'matched');
  const missing = assessments.filter((a) => a.status === 'missing');
  const extra = assessments.filter((a) => a.status === 'extra');
  return (
    <div className="recruiter-panel">
      <div className="tab-intro"><span className="tab-intro-icon"><UserCheck size={20} /></span><div><h3>Recruiter-oriented candidate screening</h3><p>A clear breakdown of the candidate\u2019s fit \u2014 matched, missing, and extra skills with a compatibility grade.</p></div></div>
      <div className="recruiter-summary">
        <div className="rs-card"><span className="rs-num" style={{ color: '#0f766e' }}>{comparison.matchedCount}</span><span>Matched</span></div>
        <div className="rs-card"><span className="rs-num" style={{ color: '#c76f12' }}>{comparison.missingCount}</span><span>Missing</span></div>
        <div className="rs-card"><span className="rs-num" style={{ color: '#7c4dae' }}>{comparison.additionalCount}</span><span>Extra</span></div>
        <div className="rs-card"><span className="rs-num" style={{ color: '#0f766e' }}>{comparison.compatibilityScore}</span><span>Score</span></div>
        <div className="rs-card"><span className="rs-num" style={{ color: '#0f766e' }}>{comparison.grade}</span><span>Grade</span></div>
      </div>
      <div className="recruiter-table">
        <div className="rt-head">
          <span>Skill</span><span>Category</span><span>Importance</span><span>Status</span>
        </div>
        {assessments.map((a) => (
          <div className={`rt-row ${a.status}`} key={a.skill}>
            <strong>{a.skill}</strong>
            <span>{a.category}</span>
            <span><ImportancePill importance={a.importance} /></span>
            <span className={`rt-status ${a.status}`}>
              {a.status === 'matched' ? <><CheckCircle2 size={13} /> Matched</> : a.status === 'missing' ? <><X size={13} /> Missing</> : <><Plus size={13} /> Extra</>}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ===== SUITABILITY PANEL ===== */
function SuitabilityPanel({ items }: { items: SkillSuitability[] }) {
  return (
    <div className="suitability-panel">
      <div className="tab-intro"><span className="tab-intro-icon"><Award size={20} /></span><div><h3>Skill suitability assessment</h3><p>Which skills are essential for this job, which are worth learning, and which are just a bonus.</p></div></div>
      <div className="suitability-list">
        {items.map((item) => (
          <div className={`suit-card ${item.suitable ? 'suitable' : 'optional'}`} key={item.skill}>
            <span className="suit-icon" style={{ background: CATEGORY_COLORS[item.category] }}><CategoryIcon category={item.category} size={14} /></span>
            <div className="suit-main">
              <div className="suit-name-line"><strong>{item.skill}</strong><ImportancePill importance={item.importance} /></div>
              <p>{item.reason}</p>
            </div>
            <span className={`suit-badge ${item.suitable ? 'must' : 'extra'}`}>
              {item.importance === 'Core' ? 'Must have' : item.importance === 'Important' ? 'Should learn' : 'Bonus'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ===== EMPTY TAB ===== */
function EmptyTab({ icon: Icon, title, desc, cta, onCta }: { icon: ElementType; title: string; desc: string; cta: string; onCta: () => void }) {
  return (
    <div className="tab-empty-state">
      <Icon size={32} />
      <h3>{title}</h3>
      <p>{desc}</p>
      <button className="composer-analyze" onClick={onCta}>{cta} <ArrowRight size={14} /></button>
    </div>
  );
}
