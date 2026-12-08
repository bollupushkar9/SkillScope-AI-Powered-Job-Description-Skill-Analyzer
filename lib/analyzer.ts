import { SKILL_DATABASE, type SkillCategory } from './skill-database';

export type SkillImportance = 'Core' | 'Important' | 'Bonus';

export interface AnalyzedSkill {
  name: string;
  category: SkillCategory;
  importance: SkillImportance;
  evidence: string;
  mentions: number;
}

export interface CategorySummary {
  category: SkillCategory;
  count: number;
  coreCount: number;
  color: string;
}

export interface AnalysisResult {
  skills: AnalyzedSkill[];
  categories: CategorySummary[];
  totalSkills: number;
  coreSkills: number;
  importantSkills: number;
  bonusSkills: number;
  topCategory: SkillCategory | null;
  estimatedLevel: 'Entry' | 'Mid-level' | 'Senior' | 'Lead';
  language: string;
}

const CATEGORY_COLORS: Record<SkillCategory, string> = {
  'Programming Languages': '#3b82f6', Frontend: '#06b6d4', Backend: '#10b981', Database: '#f59e0b',
  'Cloud & DevOps': '#ef4444', 'Data & AI': '#8b5cf6', Mobile: '#ec4899', 'Testing & QA': '#14b8a6',
  'Tools & Platforms': '#64748b', 'Soft Skills': '#f97316', Methodologies: '#a855f7', Security: '#dc2626',
};

function normalize(value: string): string {
  return value.toLowerCase().replace(/[./+#-]/g, ' ').replace(/\s+/g, ' ').trim();
}

function containsSkill(text: string, skill: { name: string; aliases: string[] }): { count: number; evidence: string } {
  const normalizedText = normalize(text);
  const terms = [skill.name, ...skill.aliases].sort((a, b) => b.length - a.length);
  const foundTerm = terms.find((term) => {
    const normalizedTerm = normalize(term);
    if (!normalizedTerm) return false;
    const pattern = new RegExp(`(^|\\s)${normalizedTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=\\s|$)`, 'i');
    return pattern.test(normalizedText);
  });

  if (!foundTerm) return { count: 0, evidence: '' };
  const normalizedTerm = normalize(foundTerm);
  const count = normalizedText.split(normalizedTerm).length - 1;
  const index = normalizedText.indexOf(normalizedTerm);
  const start = Math.max(0, index - 72);
  const end = Math.min(normalizedText.length, index + normalizedTerm.length + 110);
  const evidence = `…${normalizedText.slice(start, end).trim()}…`;
  return { count: Math.max(1, count), evidence };
}

function determineImportance(text: string, skill: { name: string; aliases: string[]; weight: number }, mentions: number): SkillImportance {
  const lower = text.toLowerCase();
  const skillTerm = skill.name.toLowerCase();
  const explicitCore = new RegExp(`(?:required|must|need|essential|proficien|expert|strong|deep|advanced)[^.!?]{0,70}${skillTerm}|${skillTerm}[^.!?]{0,70}(?:required|must|need|essential|proficien|expert|strong|deep|advanced)`, 'i').test(lower);
  const explicitBonus = new RegExp(`(?:nice to have|plus|bonus|preferred|good to have|ideally)[^.!?]{0,70}${skillTerm}|${skillTerm}[^.!?]{0,70}(?:nice to have|plus|bonus|preferred|good to have|ideally)`, 'i').test(lower);
  if (explicitCore || skill.weight >= 3 && mentions >= 2) return 'Core';
  if (explicitBonus || skill.weight === 1) return 'Bonus';
  return 'Important';
}

const LANGUAGE_PATTERNS: Record<string, { patterns: RegExp[]; name: string }> = {
  en: { patterns: [/\b(?:requirements|responsibilities|qualifications|experience|benefits|about the role|nice to have|must have)\b/i], name: 'English' },
  es: { patterns: [/\b(?:requisitos|responsabilidades|cualificaciones|experiencia|beneficios|sobre el puesto|deseable|imprescindible)\b/i], name: 'Spanish' },
  fr: { patterns: [/\b(?:exigences|responsabilités|qualifications|expérience|avantages|à propos du poste|souhaité|requis)\b/i], name: 'French' },
  de: { patterns: [/\b(?:anforderungen|verantwortlichkeiten|qualifikationen|erfahrung|vorteile|über die stelle|wünschenswert|erforderlich)\b/i], name: 'German' },
  pt: { patterns: [/\b(?:requisitos|responsabilidades|qualificações|experiência|benefícios|sobre a vaga|desejável|obrigatório)\b/i], name: 'Portuguese' },
  it: { patterns: [/\b(?:requisiti|responsabilità|qualifiche|esperienza|benefici|riguardo al ruolo|desiderabile|obbligatorio)\b/i], name: 'Italian' },
  nl: { patterns: [/\b(?:vereisten|verantwoordelijkheden|kwalificaties|ervaring|voordelen|over de functie|gewenst|vereist)\b/i], name: 'Dutch' },
  zh: { patterns: [/要求|职责|资格|经验|福利|关于职位|优先|必须/i], name: 'Chinese' },
  ja: { patterns: [/要件|責任|資格|経験|福利厚生|ポジションについて|歓迎|必須/i], name: 'Japanese' },
  ar: { patterns: [/(?:المتطلبات|المسؤوليات|المؤهلات|الخبرة|الفوائد|عن الوظيفة|مفضل|مطلوب)/i], name: 'Arabic' },
  hi: { patterns: [/(?:आवश्यकताएं|जिम्मेदारियां|योग्यता|अनुभव|लाभ|पद के बारे में|वांछनीय|अनिवार्य)/i], name: 'Hindi' },
  ru: { patterns: [/(?:требования|обязанности|квалификация|опыт|преимущества|о должности|желательно|обязательно)/i], name: 'Russian' },
};

function detectLanguage(text: string): string {
  for (const [code, cfg] of Object.entries(LANGUAGE_PATTERNS)) {
    if (cfg.patterns.some((p) => p.test(text))) return code;
  }
  return 'en';
}

export function analyzeJobDescription(text: string): AnalysisResult {
  const skills: AnalyzedSkill[] = [];
  for (const entry of SKILL_DATABASE) {
    const match = containsSkill(text, entry);
    if (match.count > 0) {
      skills.push({
        name: entry.name,
        category: entry.category,
        importance: determineImportance(text, entry, match.count),
        evidence: match.evidence,
        mentions: match.count,
      });
    }
  }

  const importanceOrder: Record<SkillImportance, number> = { Core: 0, Important: 1, Bonus: 2 };
  skills.sort((a, b) => importanceOrder[a.importance] - importanceOrder[b.importance] || b.mentions - a.mentions || a.name.localeCompare(b.name));
  const categoryMap = new Map<SkillCategory, AnalyzedSkill[]>();
  for (const skill of skills) {
    const group = categoryMap.get(skill.category) ?? [];
    group.push(skill);
    categoryMap.set(skill.category, group);
  }
  const categories = Array.from(categoryMap.entries())
    .map(([category, items]) => ({ category, count: items.length, coreCount: items.filter((item) => item.importance === 'Core').length, color: CATEGORY_COLORS[category] }))
    .sort((a, b) => b.count - a.count);

  const coreSkills = skills.filter((skill) => skill.importance === 'Core').length;
  const importantSkills = skills.filter((skill) => skill.importance === 'Important').length;
  const bonusSkills = skills.filter((skill) => skill.importance === 'Bonus').length;
  const topCategory = categories[0]?.category ?? null;
  const seniorityTerms = text.toLowerCase();
  const estimatedLevel = /(?:director|principal|staff|head of|lead engineer|engineering lead|architect)/.test(seniorityTerms)
    ? 'Lead'
    : /(?:senior|sr\.?|5\+ years|6\+ years|7\+ years|8\+ years|10\+ years)/.test(seniorityTerms)
      ? 'Senior'
      : /(?:mid-level|mid level|3\+ years|4\+ years)/.test(seniorityTerms)
        ? 'Mid-level'
        : 'Entry';

  return { skills, categories, totalSkills: skills.length, coreSkills, importantSkills, bonusSkills, topCategory, estimatedLevel, language: detectLanguage(text) };
}

export interface ResumeComparison {
  matchPercent: number;
  compatibilityScore: number;
  matched: AnalyzedSkill[];
  missing: AnalyzedSkill[];
  additional: AnalyzedSkill[];
  matchedCount: number;
  missingCount: number;
  additionalCount: number;
  coreMatched: number;
  coreMissing: number;
  coreMatchPercent: number;
  importantMatched: number;
  bonusMatched: number;
  grade: 'A' | 'B' | 'C' | 'D';
}

export function compareResume(jobResult: AnalysisResult, resumeText: string): ResumeComparison {
  const resumeResult = analyzeJobDescription(resumeText);
  const resumeSkillNames = new Set(resumeResult.skills.map((s) => s.name));
  const jobSkillNames = new Set(jobResult.skills.map((s) => s.name));
  const matched = jobResult.skills.filter((s) => resumeSkillNames.has(s.name));
  const missing = jobResult.skills.filter((s) => !resumeSkillNames.has(s.name));
  const additional = resumeResult.skills.filter((s) => !jobSkillNames.has(s.name));
  const matchedCount = matched.length;
  const missingCount = missing.length;
  const additionalCount = additional.length;
  const coreMatched = matched.filter((s) => s.importance === 'Core').length;
  const coreMissing = missing.filter((s) => s.importance === 'Core').length;
  const coreTotal = coreMatched + coreMissing;
  const coreMatchPercent = coreTotal > 0 ? coreMatched / coreTotal * 100 : 100;
  const importantMatched = matched.filter((s) => s.importance === 'Important').length;
  const bonusMatched = matched.filter((s) => s.importance === 'Bonus').length;
  const matchPercent = jobResult.totalSkills > 0 ? matchedCount / jobResult.totalSkills * 100 : 0;
  const compatibilityScore = Math.round(
    matchPercent * 0.4 + coreMatchPercent * 0.4 + (jobResult.totalSkills > 0 ? (importantMatched + bonusMatched) / jobResult.totalSkills * 100 : 0) * 0.2
  );
  const grade: ResumeComparison['grade'] = compatibilityScore >= 85 ? 'A' : compatibilityScore >= 70 ? 'B' : compatibilityScore >= 50 ? 'C' : 'D';
  return { matchPercent, compatibilityScore, matched, missing, additional, matchedCount, missingCount, additionalCount, coreMatched, coreMissing, coreMatchPercent, importantMatched, bonusMatched, grade };
}

export interface LearningRecommendation {
  skill: string;
  category: SkillCategory;
  importance: SkillImportance;
  priority: 'High' | 'Medium' | 'Low';
  reason: string;
  resources: { type: string; label: string }[];
}

export function getLearningRecommendations(comparison: ResumeComparison): LearningRecommendation[] {
  const recs: LearningRecommendation[] = [];
  for (const skill of comparison.missing) {
    const priority: LearningRecommendation['priority'] = skill.importance === 'Core' ? 'High' : skill.importance === 'Important' ? 'Medium' : 'Low';
    const reason = skill.importance === 'Core'
      ? `This is a must-have skill for the role. Learning it will significantly improve your compatibility.`
      : skill.importance === 'Important'
        ? `This skill is important for the role and would strengthen your application.`
        : `This is a nice-to-have skill that could give you an edge over other candidates.`;
    const resources = getSkillResources(skill.name);
    recs.push({ skill: skill.name, category: skill.category, importance: skill.importance, priority, reason, resources });
  }
  return recs.sort((a, b) => {
    const order = { High: 0, Medium: 1, Low: 2 };
    return order[a.priority] - order[b.priority];
  });
}

function getSkillResources(skillName: string): { type: string; label: string }[] {
  const lower = skillName.toLowerCase();
  const resources: { type: string; label: string }[] = [];
  if (/(?:react|vue|angular|svelte|next|nuxt|frontend)/.test(lower)) {
    resources.push({ type: 'Docs', label: 'Official documentation' }, { type: 'Course', label: 'Frontend Masters or Udemy course' }, { type: 'Practice', label: 'Build a small project' });
  } else if (/(?:python|java|go|rust|typescript|javascript)/.test(lower)) {
    resources.push({ type: 'Docs', label: 'Language documentation' }, { type: 'Course', label: 'Codecademy or freeCodeCamp' }, { type: 'Practice', label: 'LeetCode / Exercism exercises' });
  } else if (/(?:docker|kubernetes|aws|azure|cloud|devops|ci\/cd)/.test(lower)) {
    resources.push({ type: 'Docs', label: 'Cloud provider docs' }, { type: 'Course', label: 'A Cloud Guru / Coursera' }, { type: 'Practice', label: 'Set up a home lab project' });
  } else if (/(?:sql|postgres|mysql|database|mongodb|redis)/.test(lower)) {
    resources.push({ type: 'Docs', label: 'Database documentation' }, { type: 'Course', label: 'DataCamp or Mode Analytics tutorial' }, { type: 'Practice', label: 'Design a schema and query it' });
  } else if (/(?:machine learning|deep learning|nlp|data|ai|tensorflow|pytorch)/.test(lower)) {
    resources.push({ type: 'Course', label: 'Coursera ML by Andrew Ng' }, { type: 'Docs', label: 'Framework documentation' }, { type: 'Practice', label: 'Kaggle competition' });
  } else if (/(?:communication|leadership|teamwork|collaboration|problem)/.test(lower)) {
    resources.push({ type: 'Book', label: 'Relevant soft skills book' }, { type: 'Practice', label: 'Join a Toastmasters or meetup group' });
  } else {
    resources.push({ type: 'Docs', label: 'Search for official docs' }, { type: 'Course', label: 'YouTube tutorials' }, { type: 'Practice', label: 'Hands-on practice project' });
  }
  return resources;
}

export interface ResumeOptimization {
  tip: string;
  detail: string;
  type: 'keyword' | 'structure' | 'emphasis' | 'gap';
}

export function getResumeOptimizations(comparison: ResumeComparison, jobResult: AnalysisResult): ResumeOptimization[] {
  const tips: ResumeOptimization[] = [];
  if (comparison.missing.length > 0) {
    const coreMissing = comparison.missing.filter((s) => s.importance === 'Core');
    if (coreMissing.length > 0) {
      tips.push({ tip: `Add missing core skills: ${coreMissing.slice(0, 5).map((s) => s.name).join(', ')}`, detail: `These are must-have skills for the role. If you have any experience with them, even informal or academic, include them in your skills section.`, type: 'gap' });
    }
    const importantMissing = comparison.missing.filter((s) => s.importance === 'Important');
    if (importantMissing.length > 0) {
      tips.push({ tip: `Consider adding: ${importantMissing.slice(0, 5).map((s) => s.name).join(', ')}`, detail: `These important skills appear in the job description but not your resume. Add them if you have relevant experience.`, type: 'keyword' });
    }
  }
  if (comparison.matched.length > 0) {
    const coreMatched = comparison.matched.filter((s) => s.importance === 'Core');
    if (coreMatched.length > 0) {
      tips.push({ tip: `Emphasize your matched core skills: ${coreMatched.slice(0, 5).map((s) => s.name).join(', ')}`, detail: `These are the most critical skills for the role. Make sure they appear prominently in your resume summary and experience bullets.`, type: 'emphasis' });
    }
  }
  if (comparison.additional.length > 0) {
    tips.push({ tip: `Reframe extra skills as transferable strengths`, detail: `You have ${comparison.additional.length} skills not required by this job. Consider whether any are transferable — e.g., ${comparison.additional.slice(0, 3).map((s) => s.name).join(', ')} could show breadth.`, type: 'structure' });
  }
  if (comparison.coreMatchPercent < 100) {
    tips.push({ tip: `Your core skill coverage is ${Math.round(comparison.coreMatchPercent)}%`, detail: `Aim for 100% core skill coverage. If you truly lack a core skill, consider a quick learning sprint or highlight adjacent experience.`, type: 'gap' });
  }
  if (comparison.matched.length > 0 && comparison.matched.length < jobResult.totalSkills) {
    tips.push({ tip: `Tailor your resume for this specific role`, detail: `Only ${comparison.matchedCount} of ${jobResult.totalSkills} required skills appear in your resume. Customize your resume for each application rather than using a one-size-fits-all version.`, type: 'structure' });
  }
  if (tips.length === 0) {
    tips.push({ tip: `Your resume is well-aligned with this role`, detail: `All required skills are present. Focus on quantifying your achievements and impact in your experience bullets.`, type: 'emphasis' });
  }
  return tips;
}

export interface InterviewQuestion {
  question: string;
  type: 'Technical' | 'Behavioral' | 'Situational' | 'Experience';
  skill: string;
  difficulty: 'Basic' | 'Intermediate' | 'Advanced';
}

const BEHAVIORAL_TEMPLATES = [
  'Tell me about a time when you used {skill} to solve a challenging problem.',
  'Describe a project where {skill} played a key role. What was the outcome?',
  'How do you stay current with best practices in {skill}?',
  'Tell me about a time you had to explain {skill} to a non-technical stakeholder.',
  'What was the most complex {skill} challenge you\u2019ve faced, and how did you handle it?',
];

const TECHNICAL_TEMPLATES = [
  'Can you explain how {skill} works under the hood?',
  'How would you decide between {skill} and an alternative approach?',
  'Walk me through how you would implement a solution using {skill}.',
  'What are common pitfalls or mistakes when working with {skill}?',
  'How do you debug and optimize {skill} in production?',
];

const SITUATIONAL_TEMPLATES = [
  'If you joined our team, how would you apply your {skill} experience in the first 90 days?',
  'Imagine you disagree with a colleague on how to use {skill}. How would you resolve it?',
  'How would you prioritize learning {skill} alongside your other responsibilities?',
];

export function generateInterviewQuestions(jobResult: AnalysisResult): InterviewQuestion[] {
  const questions: InterviewQuestion[] = [];
  const coreSkills = jobResult.skills.filter((s) => s.importance === 'Core').slice(0, 6);
  const importantSkills = jobResult.skills.filter((s) => s.importance === 'Important').slice(0, 4);
  const softSkills = jobResult.skills.filter((s) => s.category === 'Soft Skills').slice(0, 3);

  for (const skill of coreSkills) {
    const template = TECHNICAL_TEMPLATES[Math.floor(Math.random() * TECHNICAL_TEMPLATES.length)];
    questions.push({ question: template.replace('{skill}', skill.name), type: 'Technical', skill: skill.name, difficulty: 'Advanced' });
  }
  for (const skill of importantSkills) {
    const template = TECHNICAL_TEMPLATES[Math.floor(Math.random() * TECHNICAL_TEMPLATES.length)];
    questions.push({ question: template.replace('{skill}', skill.name), type: 'Technical', skill: skill.name, difficulty: 'Intermediate' });
  }
  for (const skill of softSkills) {
    const template = BEHAVIORAL_TEMPLATES[Math.floor(Math.random() * BEHAVIORAL_TEMPLATES.length)];
    questions.push({ question: template.replace('{skill}', skill.name.toLowerCase()), type: 'Behavioral', skill: skill.name, difficulty: 'Basic' });
  }
  for (const skill of coreSkills.slice(0, 2)) {
    const template = SITUATIONAL_TEMPLATES[Math.floor(Math.random() * SITUATIONAL_TEMPLATES.length)];
    questions.push({ question: template.replace('{skill}', skill.name), type: 'Situational', skill: skill.name, difficulty: 'Intermediate' });
  }
  questions.push({ question: 'Walk us through your resume and highlight the experience most relevant to this role.', type: 'Experience', skill: 'General', difficulty: 'Basic' });
  questions.push({ question: 'Why are you interested in this role, and what makes you a good fit?', type: 'Experience', skill: 'General', difficulty: 'Basic' });
  return questions;
}

export interface CandidateAssessment {
  skill: string;
  category: SkillCategory;
  importance: SkillImportance;
  status: 'matched' | 'missing' | 'extra';
  weight: number;
}

export function assessCandidate(jobResult: AnalysisResult, resumeText: string): CandidateAssessment[] {
  const resumeResult = analyzeJobDescription(resumeText);
  const resumeSkillNames = new Set(resumeResult.skills.map((s) => s.name));
  const jobSkillNames = new Set(jobResult.skills.map((s) => s.name));
  const assessments: CandidateAssessment[] = [];
  for (const skill of jobResult.skills) {
    const matched = resumeSkillNames.has(skill.name);
    const weight = skill.importance === 'Core' ? 3 : skill.importance === 'Important' ? 2 : 1;
    assessments.push({ skill: skill.name, category: skill.category, importance: skill.importance, status: matched ? 'matched' : 'missing', weight: matched ? weight : 0 });
  }
  for (const skill of resumeResult.skills) {
    if (!jobSkillNames.has(skill.name)) {
      assessments.push({ skill: skill.name, category: skill.category, importance: skill.importance, status: 'extra', weight: 1 });
    }
  }
  return assessments.sort((a, b) => {
    const order = { matched: 0, missing: 1, extra: 2 };
    if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
    const impOrder = { Core: 0, Important: 1, Bonus: 2 };
    return impOrder[a.importance] - impOrder[b.importance];
  });
}

export interface SkillSuitability {
  skill: string;
  category: SkillCategory;
  importance: SkillImportance;
  suitable: boolean;
  reason: string;
}

export function getSkillSuitability(jobResult: AnalysisResult): SkillSuitability[] {
  return jobResult.skills.map((skill) => {
    const suitable = skill.importance === 'Core' || skill.importance === 'Important';
    const reason = skill.importance === 'Core'
      ? `Essential for this role \u2014 you must have or learn this skill.`
      : skill.importance === 'Important'
        ? `Important for this role \u2014 having this skill strengthens your application.`
        : `Optional bonus skill \u2014 nice to have but not required.`;
    return { skill: skill.name, category: skill.category, importance: skill.importance, suitable, reason };
  });
}

export function extractJobTitle(text: string): string {
  const firstLines = text.split('\n').map((line) => line.trim()).filter(Boolean).slice(0, 6);
  const titleLine = firstLines.find((line) => /(?:engineer|developer|designer|manager|analyst|scientist|specialist|architect|consultant|director|intern|administrator|coordinator|lead)/i.test(line) && line.length < 100);
  return titleLine?.replace(/^(job title|position|role)\s*[:\-]\s*/i, '') || 'Untitled job description';
}

export function getLanguageName(code: string): string {
  return LANGUAGE_PATTERNS[code]?.name ?? 'English';
}
