import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCheck2,
  FileText,
  Loader2,
  Sparkles,
  Target,
} from 'lucide-react';
import { TOOL_CATALOG } from '../../utils/routes';
import { UiLang } from '../../utils/siteI18n';
import {
  ATS_STARTER_PRESETS,
  ATS_TONE_OPTIONS,
  AtsPageSize,
  AtsTailorResult,
  AtsTone,
  fetchAtsResumeStatusApi,
  tailorResumeAndCoverLetterApi,
} from '../../services/atsResumeService';
import { exportCoverLetterPdf, exportTailoredResumePdf } from '../../utils/atsPdfExporter';
import { useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface AiAtsResumeTailorToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

const DEFAULT_PRESET = ATS_STARTER_PRESETS[0];

export const AiAtsResumeTailorTool: React.FC<AiAtsResumeTailorToolProps> = ({
  uiLang,
  isPro,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const toolMeta = useMemo(
    () => TOOL_CATALOG.find((item) => item.route === '/ai-ats-resume-tailor'),
    []
  );

  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [candidateName, setCandidateName] = useState(DEFAULT_PRESET.candidateName);
  const [contactLine, setContactLine] = useState(
    'San Francisco, CA | jordan.patel@email.com | linkedin.com/in/jordanpatel'
  );
  const [targetRole, setTargetRole] = useState(DEFAULT_PRESET.targetRole);
  const [companyName, setCompanyName] = useState(DEFAULT_PRESET.companyName);
  const [tone, setTone] = useState<AtsTone>(DEFAULT_PRESET.tone);
  const [resumeText, setResumeText] = useState(DEFAULT_PRESET.resumeText);
  const [jobDescription, setJobDescription] = useState(DEFAULT_PRESET.jobDescription);

  const [isTailoring, setIsTailoring] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeOutputTab, setActiveOutputTab] = useState<'resume' | 'cover'>('resume');
  const [pageSize, setPageSize] = useState<AtsPageSize>('letter');
  const [copiedCover, setCopiedCover] = useState(false);
  const [copiedResume, setCopiedResume] = useState(false);
  const [lastDownloadBytes, setLastDownloadBytes] = useState<number | null>(null);
  const [lastDownloadTitle, setLastDownloadTitle] = useState<string>('');

  const [result, setResult] = useState<AtsTailorResult | null>(null);

  useEffect(() => {
    void fetchAtsResumeStatusApi()
      .then((res) => setGeminiConfigured(res.geminiConfigured))
      .catch(() => setGeminiConfigured(null));
  }, []);

  const handleLoadPreset = (presetId: string) => {
    const preset = ATS_STARTER_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setCandidateName(preset.candidateName);
    setTargetRole(preset.targetRole);
    setCompanyName(preset.companyName);
    setTone(preset.tone);
    setResumeText(preset.resumeText);
    setJobDescription(preset.jobDescription);
    setErrorMsg('');
    setResult(null);
  };

  useToolSampleLoader('/ai-ats-resume-tailor', () => {
    handleLoadPreset(ATS_STARTER_PRESETS[0].id);
  });

  const handleTailor = async () => {
    setErrorMsg('');
    if (resumeText.trim().length < 30) {
      setErrorMsg('Please paste your current resume or experience bullets (at least 30 characters).');
      return;
    }
    if (jobDescription.trim().length < 30) {
      setErrorMsg('Please paste the target Job Description (at least 30 characters).');
      return;
    }
    setIsTailoring(true);
    try {
      const tailored = await tailorResumeAndCoverLetterApi({
        resumeText: resumeText.trim(),
        jobDescription: jobDescription.trim(),
        candidateName: candidateName.trim(),
        targetRole: targetRole.trim(),
        companyName: companyName.trim(),
        tone,
      });
      setResult(tailored);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to tailor resume right now.');
    } finally {
      setIsTailoring(false);
    }
  };

  const triggerBlobDownload = (blob: Blob, filename: string, titleLabel: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setLastDownloadBytes(blob.size);
    setLastDownloadTitle(titleLabel);
    onToolDownload();
  };

  const handleDownloadResumePdf = () => {
    if (!result) return;
    const { blob, filename } = exportTailoredResumePdf({
      candidateName: candidateName.trim() || 'Candidate Name',
      contactLine: contactLine.trim(),
      targetRole: targetRole.trim(),
      pageSize,
      result,
    });
    triggerBlobDownload(blob, filename, `${targetRole || 'ATS Tailored'} Resume PDF`);
  };

  const handleDownloadCoverLetterPdf = () => {
    if (!result) return;
    const { blob, filename } = exportCoverLetterPdf({
      candidateName: candidateName.trim() || 'Candidate Name',
      contactLine: contactLine.trim(),
      companyName: companyName.trim(),
      targetRole: targetRole.trim(),
      pageSize,
      result,
    });
    triggerBlobDownload(blob, filename, `${companyName || 'Tailored'} Cover Letter PDF`);
  };

  const handleCopyCoverLetter = async () => {
    if (!result) return;
    const cl = result.coverLetter;
    const fullText = [
      cl.salutation,
      cl.openingParagraph,
      cl.bodyParagraph1,
      cl.bodyParagraph2,
      cl.closingParagraph,
      cl.signOff,
    ].join('\n\n');
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedCover(true);
      setTimeout(() => setCopiedCover(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleCopyTailoredResume = async () => {
    if (!result) return;
    const text = [
      candidateName || 'Candidate',
      result.tailoredHeadline,
      contactLine,
      '',
      'PROFESSIONAL SUMMARY',
      result.professionalSummary,
      '',
      'CORE SKILLS',
      result.coreSkills.join(' | '),
      '',
      'TAILORED EXPERIENCE HIGHLIGHTS',
      ...result.tailoredBullets.map((b) => `- ${b.rewrittenBullet}`),
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedResume(true);
      setTimeout(() => setCopiedResume(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <ToolShell
      route="/ai-ats-resume-tailor"
      title={toolMeta?.title[uiLang] ?? 'AI ATS Resume Tailor & Cover Letter'}
      subtitle={
        toolMeta?.shortDesc[uiLang] ??
        'Paste your current resume + target Job Description -> Gemini AI rewrites high-ATS experience bullets, calculates keyword match score, writes a tailored cover letter & exports clean PDFs.'
      }
      uiLang={uiLang}
      isPro={isPro}
      onBackHome={onBackHome}
      onOpenProModal={onOpenProModal}
    >
      <div className="p-4 sm:p-6 space-y-6">
        {geminiConfigured === false && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong>Gemini API Key Required:</strong> Configure{' '}
              <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">GEMINI_API_KEY</code> on
              the server to enable live AI ATS bullet rewriting and tailored cover letter
              generation. You can preview sample resumes and job descriptions below.
            </p>
          </div>
        )}
        {/* Global Preset Strip */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mr-1">
            <Briefcase className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
            <span>Global Samples:</span>
          </span>
          {ATS_STARTER_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleLoadPreset(preset.id)}
              className="px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-xs font-bold text-indigo-800 transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Profile & Targeting Settings */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Target className="w-4 h-4 text-indigo-600" aria-hidden="true" />
              <span>1. Candidate Details &amp; Job Description Matching</span>
            </h2>
            {geminiConfigured !== null && (
              <span
                className={`text-[11px] font-semibold ${
                  geminiConfigured ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {geminiConfigured ? 'Gemini ATS Optimizer Ready' : 'Server Configuration Required'}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label htmlFor="ats-name" className="block text-xs font-bold text-slate-700 mb-1">
                Full Name
              </label>
              <input
                id="ats-name"
                type="text"
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                placeholder="Jordan Patel"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="ats-role" className="block text-xs font-bold text-slate-700 mb-1">
                Target Role
              </label>
              <input
                id="ats-role"
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="Senior Product Manager"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="ats-company" className="block text-xs font-bold text-slate-700 mb-1">
                Target Company
              </label>
              <input
                id="ats-company"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="StripeFlow Cloud"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="ats-tone" className="block text-xs font-bold text-slate-700 mb-1">
                Optimization Style
              </label>
              <select
                id="ats-tone"
                value={tone}
                onChange={(e) => setTone(e.target.value as AtsTone)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800"
              >
                {ATS_TONE_OPTIONS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="ats-contact" className="block text-xs font-bold text-slate-700 mb-1">
              PDF Contact Header (City, Email, LinkedIn / GitHub)
            </label>
            <input
              id="ats-contact"
              type="text"
              value={contactLine}
              onChange={(e) => setContactLine(e.target.value)}
              placeholder="New York, NY | name@email.com | linkedin.com/in/profile"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="ats-resume-text" className="text-xs font-bold text-slate-700">
                  Your Current Resume / Experience Bullets
                </label>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  {resumeText.length} chars
                </span>
              </div>
              <textarea
                id="ats-resume-text"
                rows={8}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your resume text, summary, skills, and work bullets here..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="ats-jd-text" className="text-xs font-bold text-slate-700">
                  Target Job Description (JD)
                </label>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  {jobDescription.length} chars
                </span>
              </div>
              <textarea
                id="ats-jd-text"
                rows={8}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the full job posting, responsibilities, and required qualifications here..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleTailor()}
            disabled={isTailoring}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] hover:brightness-105 text-white font-bold text-sm py-3.5 px-5 transition-all cursor-pointer disabled:opacity-60 shadow-sm"
          >
            {isTailoring ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing ATS Keywords &amp; Rewriting Resume + Cover Letter...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Tailor Resume &amp; Cover Letter with AI</span>
              </>
            )}
          </button>
        </div>

        {/* Results & PDF Studio */}
        {result && (
          <div className="space-y-5">
            {/* ATS Score Uplift & Keywords */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/90 to-white p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <Award className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    <span>ATS Match Uplift</span>
                  </h3>
                  <span className="text-xs font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                    +{result.estimatedScoreAfter - result.estimatedScoreBefore} pts
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white border border-slate-200 p-3">
                    <div className="text-[11px] font-bold text-slate-500">Original Resume</div>
                    <div className="text-2xl font-black text-slate-700 tabular-nums mt-0.5">
                      {result.estimatedScoreBefore}%
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-amber-500 rounded-full"
                        style={{ width: `${result.estimatedScoreBefore}%` }}
                      />
                    </div>
                  </div>

                  <div className="rounded-xl bg-white border border-emerald-300 p-3 shadow-2xs">
                    <div className="text-[11px] font-bold text-emerald-700">Tailored ATS Score</div>
                    <div className="text-2xl font-black text-emerald-700 tabular-nums mt-0.5">
                      {result.estimatedScoreAfter}%
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-emerald-100 overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full"
                        style={{ width: `${result.estimatedScoreAfter}%` }}
                      />
                    </div>
                  </div>
                </div>

                {result.recruiterTips.length > 0 && (
                  <ul className="space-y-1.5 text-xs text-slate-700 pt-1">
                    {result.recruiterTips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 mb-2">
                    Matched JD Keywords ({result.matchedKeywords.length})
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {result.matchedKeywords.map((kw, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>

                {result.missingKeywords.length > 0 && (
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 mb-2">
                      High-Priority Keywords Added / Addressed ({result.missingKeywords.length})
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {result.missingKeywords.map((kw, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-md bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-800"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Editable Tabs + PDF Export Toolbar */}
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveOutputTab('resume')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                      activeOutputTab === 'resume'
                        ? 'bg-[#1E40AF] text-white shadow-2xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <FileCheck2 className="w-4 h-4" />
                    <span>Tailored ATS Resume ({result.tailoredBullets.length} bullets)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveOutputTab('cover')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                      activeOutputTab === 'cover'
                        ? 'bg-[#1E40AF] text-white shadow-2xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    <span>Tailored Cover Letter</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-600">PDF Format:</span>
                  {(['letter', 'a4'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setPageSize(sz)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                        pageSize === sz
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'bg-white border-slate-300 text-slate-700'
                      }`}
                    >
                      {sz === 'letter' ? 'US Letter' : 'A4'}
                    </button>
                  ))}
                </div>
              </div>

              {activeOutputTab === 'resume' ? (
                <div className="p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-500">
                      Edit any section below before exporting your selectable-text ATS PDF
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyTailoredResume()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      {copiedResume ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Copied Text</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Resume Text</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="out-headline"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Tailored Headline
                    </label>
                    <input
                      id="out-headline"
                      type="text"
                      value={result.tailoredHeadline}
                      onChange={(e) =>
                        setResult((prev) =>
                          prev ? { ...prev, tailoredHeadline: e.target.value } : prev
                        )
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="out-summary"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      ATS-Optimized Professional Summary
                    </label>
                    <textarea
                      id="out-summary"
                      rows={3}
                      value={result.professionalSummary}
                      onChange={(e) =>
                        setResult((prev) =>
                          prev ? { ...prev, professionalSummary: e.target.value } : prev
                        )
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900 leading-relaxed"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="out-skills"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Core Skills &amp; ATS Keywords (comma-separated)
                    </label>
                    <input
                      id="out-skills"
                      type="text"
                      value={result.coreSkills.join(', ')}
                      onChange={(e) =>
                        setResult((prev) =>
                          prev
                            ? {
                                ...prev,
                                coreSkills: e.target.value
                                  .split(',')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              }
                            : prev
                        )
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="text-xs font-bold text-slate-700">
                      Rewritten Experience Bullets
                    </div>
                    {result.tailoredBullets.map((item, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <span className="font-bold text-slate-500">
                            Based on: {item.originalContext}
                          </span>
                          <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                            {item.impactFocus}
                          </span>
                        </div>
                        <textarea
                          rows={2}
                          value={item.rewrittenBullet}
                          onChange={(e) => {
                            const val = e.target.value;
                            setResult((prev) => {
                              if (!prev) return prev;
                              const next = [...prev.tailoredBullets];
                              next[idx] = { ...next[idx], rewrittenBullet: val };
                              return { ...prev, tailoredBullets: next };
                            });
                          }}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 leading-relaxed"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-500">
                      Customize any paragraph of your tailored cover letter
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyCoverLetter()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      {copiedCover ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Copied Cover Letter</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Cover Letter</span>
                        </>
                      )}
                    </button>
                  </div>

                  <input
                    type="text"
                    value={result.coverLetter.salutation}
                    onChange={(e) =>
                      setResult((prev) =>
                        prev
                          ? {
                              ...prev,
                              coverLetter: { ...prev.coverLetter, salutation: e.target.value },
                            }
                          : prev
                      )
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900"
                  />

                  {(
                    [
                      { key: 'openingParagraph', label: 'Opening Hook' },
                      { key: 'bodyParagraph1', label: 'Achievements & Alignment' },
                      { key: 'bodyParagraph2', label: 'Value & Culture Fit' },
                      { key: 'closingParagraph', label: 'Closing Call-to-Action' },
                    ] as const
                  ).map((field) => (
                    <div key={field.key}>
                      <span className="block text-[11px] font-bold text-slate-500 mb-1">
                        {field.label}
                      </span>
                      <textarea
                        rows={3}
                        value={result.coverLetter[field.key]}
                        onChange={(e) => {
                          const val = e.target.value;
                          setResult((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  coverLetter: { ...prev.coverLetter, [field.key]: val },
                                }
                              : prev
                          );
                        }}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900 leading-relaxed"
                      />
                    </div>
                  ))}

                  <textarea
                    rows={2}
                    value={result.coverLetter.signOff}
                    onChange={(e) =>
                      setResult((prev) =>
                        prev
                          ? {
                              ...prev,
                              coverLetter: { ...prev.coverLetter, signOff: e.target.value },
                            }
                          : prev
                      )
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900"
                  />
                </div>
              )}

              {/* Download Bar */}
              <div className="border-t border-slate-200 bg-slate-50 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleDownloadResumePdf}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-xs sm:text-sm py-3 px-4 transition-colors cursor-pointer shadow-xs"
                >
                  <Download className="w-4 h-4" />
                  <span>Download ATS Resume ({pageSize === 'letter' ? 'US Letter' : 'A4'} PDF)</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadCoverLetterPdf}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#4F46E5] hover:brightness-105 text-white font-bold text-xs sm:text-sm py-3 px-4 transition-all cursor-pointer shadow-xs"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    Download Cover Letter ({pageSize === 'letter' ? 'US Letter' : 'A4'} PDF)
                  </span>
                </button>
              </div>
            </div>

            {lastDownloadBytes !== null && (
              <PostDownloadSuccessBar
                uiLang={uiLang}
                route="/ai-ats-resume-tailor"
                toolTitle={lastDownloadTitle || 'ATS Tailored Resume'}
                fileSizeBytes={lastDownloadBytes}
              />
            )}
          </div>
        )}
      </div>
    </ToolShell>
  );
};
