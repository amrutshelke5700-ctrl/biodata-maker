import { fetchWithTimeout } from '../utils/fetchWithTimeout';

export type AtsTone = 'impact' | 'executive' | 'concise' | 'startup';
export type AtsPageSize = 'letter' | 'a4';

export interface TailoredBulletItem {
  originalContext: string;
  rewrittenBullet: string;
  impactFocus: string;
}

export interface CoverLetterContent {
  salutation: string;
  openingParagraph: string;
  bodyParagraph1: string;
  bodyParagraph2: string;
  closingParagraph: string;
  signOff: string;
}

export interface AtsTailorResult {
  estimatedScoreBefore: number;
  estimatedScoreAfter: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  tailoredHeadline: string;
  professionalSummary: string;
  coreSkills: string[];
  tailoredBullets: TailoredBulletItem[];
  coverLetter: CoverLetterContent;
  recruiterTips: string[];
}

export interface AtsStarterPreset {
  id: string;
  label: string;
  candidateName: string;
  targetRole: string;
  companyName: string;
  tone: AtsTone;
  resumeText: string;
  jobDescription: string;
}

export const ATS_TONE_OPTIONS: Array<{ id: AtsTone; label: string; desc: string }> = [
  { id: 'impact', label: 'Metrics & ATS Impact', desc: 'Action verbs + quantified ROI' },
  { id: 'executive', label: 'Executive Leadership', desc: 'Strategy, scale & ownership' },
  { id: 'startup', label: 'High-Growth Startup', desc: 'Fast shipping & 0-to-1 builder' },
  { id: 'concise', label: 'Ultra-Concise', desc: 'Tight 1-line recruiter bullets' },
];

export const ATS_STARTER_PRESETS: AtsStarterPreset[] = [
  {
    id: 'us-product-manager',
    label: 'US Product Manager ($165k)',
    candidateName: 'Jordan Patel',
    targetRole: 'Senior Product Manager, Growth',
    companyName: 'StripeFlow Cloud',
    tone: 'impact',
    resumeText: `Jordan Patel — Product Manager (5+ years SaaS & Payments)
Experience:
- Worked on onboarding redesign for SMB merchants in B2B fintech app.
- Collaborated with engineers and designers to launch self-serve billing dashboard.
- Managed roadmap backlog, ran user interviews, and tracked funnel metrics in Amplitude.
- Helped reduce support tickets by adding in-app tooltips and knowledge base links.
Skills: Product Management, SQL, Figma, Jira, A/B Testing, Agile, Stakeholder Communication.`,
    jobDescription: `Senior Product Manager, Growth (San Francisco / Remote — $155,000 - $175,000 USD)
We are seeking a data-driven Senior Product Manager to lead Activation, Self-Serve Monetization, and Lifecycle Experimentation for our global B2B SaaS platform.
Key Responsibilities & Requirements:
- Own end-to-end activation funnel optimization, PLG (Product-Led Growth) pricing experiments, and onboarding conversion.
- Partner closely with Engineering, Data Science, and Design to ship A/B experiments weekly.
- Proficiency in SQL, Amplitude/Mixpanel cohort analytics, churn reduction, and cross-functional executive alignment.
- 4+ years building high-scale fintech or B2B SaaS products.`,
  },
  {
    id: 'remote-fullstack-swe',
    label: 'Remote Full-Stack Engineer ($140k)',
    candidateName: 'Elena Brooks',
    targetRole: 'Senior Full-Stack Software Engineer',
    companyName: 'Veloce Labs',
    tone: 'startup',
    resumeText: `Elena Brooks — Software Engineer (TypeScript, React, Node.js)
Experience:
- Built customer dashboard features in React and TypeScript and connected REST APIs.
- Maintained PostgreSQL queries and added Redis caching to speed up slow pages.
- Wrote automated tests and reviewed pull requests for a team of 6 developers.
- Migrated legacy build scripts to Vite and Docker containers on AWS.
Skills: TypeScript, React, Node.js, PostgreSQL, Docker, AWS, REST APIs, Git.`,
    jobDescription: `Senior Full-Stack Software Engineer (Remote Global — $130,000 - $155,000 USD)
Join our core platform team architecting low-latency web workflows with TypeScript, React 19, Node.js, and PostgreSQL.
Requirements:
- Proven track record optimizing API latency, database indexing, and distributed caching (Redis).
- Strong command of CI/CD automation, Dockerized cloud deployments on AWS, and observability.
- Ability to mentor peers through rigorous code reviews, testing, and system architecture.`,
  },
  {
    id: 'global-growth-marketing',
    label: 'Growth Marketing Lead ($120k)',
    candidateName: 'Rhea Nair',
    targetRole: 'Performance & Growth Marketing Lead',
    companyName: 'Northstar Commerce',
    tone: 'executive',
    resumeText: `Rhea Nair — Digital Marketing Specialist (4 years B2C & D2C)
Experience:
- Managed Meta Ads and Google Search campaigns across US and UK markets.
- Created landing pages and email drip sequences for new product launches.
- Tracked ROAS, CAC, and conversion rates in Google Analytics 4 and HubSpot.
- Worked with video creators to test short-form ad creatives every week.
Skills: Google Ads, Meta Ads Manager, GA4, HubSpot CRM, Conversion Rate Optimization, Copywriting.`,
    jobDescription: `Performance & Growth Marketing Lead (New York / Hybrid — $115,000 - $135,000 USD)
Own full-funnel paid acquisition, CRO, and retention marketing across North America and EMEA.
Requirements:
- Scale profitable paid acquisition (Meta, Google Search, YouTube) while lowering CAC and improving blended ROAS.
- Architect multi-touch attribution in GA4 and HubSpot CRM alongside rapid creative A/B testing.`,
  },
];

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status}).`);
  }
  return data;
}

export async function fetchAtsResumeStatusApi(): Promise<{
  geminiConfigured: boolean;
  model: string;
}> {
  const res = await fetchWithTimeout('/api/ats-resume/status', {}, 8000);
  return parseJsonOrThrow(res);
}

export async function tailorResumeAndCoverLetterApi(payload: {
  resumeText: string;
  jobDescription: string;
  candidateName?: string;
  targetRole?: string;
  companyName?: string;
  tone?: AtsTone;
}): Promise<AtsTailorResult> {
  const res = await fetchWithTimeout(
    '/api/ats-resume/tailor',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    60000
  );
  return parseJsonOrThrow(res);
}
