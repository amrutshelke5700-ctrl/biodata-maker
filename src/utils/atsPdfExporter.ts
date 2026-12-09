import { jsPDF } from 'jspdf';
import type { AtsPageSize, AtsTailorResult } from '../services/atsResumeService';

function sanitizePdfText(input: string): string {
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '-')
    .replace(/\u2192/g, '->')
    .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, ' ')
    .trim();
}

export function exportTailoredResumePdf(options: {
  candidateName: string;
  contactLine: string;
  targetRole: string;
  pageSize: AtsPageSize;
  result: AtsTailorResult;
}): { blob: Blob; filename: string } {
  const { candidateName, contactLine, targetRole, pageSize, result } = options;
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: pageSize,
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const marginX = 48;
  const maxWidth = pageWidth - marginX * 2;
  let y = 52;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 48) {
      pdf.addPage();
      y = 52;
    }
  };

  // Header
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(20);
  pdf.setTextColor(15, 23, 42);
  pdf.text(sanitizePdfText(candidateName || 'Candidate Name'), marginX, y);
  y += 20;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.setTextColor(30, 64, 175);
  const headlineLines = pdf.splitTextToSize(
    sanitizePdfText(result.tailoredHeadline || targetRole || 'Tailored Resume'),
    maxWidth
  );
  pdf.text(headlineLines, marginX, y);
  y += headlineLines.length * 14 + 2;

  if (contactLine.trim()) {
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9.5);
    pdf.setTextColor(71, 85, 105);
    const cLines = pdf.splitTextToSize(sanitizePdfText(contactLine), maxWidth);
    pdf.text(cLines, marginX, y);
    y += cLines.length * 13 + 4;
  }

  pdf.setDrawColor(203, 213, 225);
  pdf.setLineWidth(1);
  pdf.line(marginX, y, pageWidth - marginX, y);
  y += 20;

  // Section: Professional Summary
  const drawSectionHeading = (title: string) => {
    ensureSpace(36);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10.5);
    pdf.setTextColor(30, 64, 175);
    pdf.text(title.toUpperCase(), marginX, y);
    y += 6;
    pdf.setDrawColor(226, 232, 240);
    pdf.setLineWidth(0.75);
    pdf.line(marginX, y, pageWidth - marginX, y);
    y += 14;
  };

  drawSectionHeading('Professional Summary');
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.setTextColor(30, 41, 59);
  const sumLines = pdf.splitTextToSize(sanitizePdfText(result.professionalSummary), maxWidth);
  ensureSpace(sumLines.length * 14 + 12);
  pdf.text(sumLines, marginX, y);
  y += sumLines.length * 14 + 14;

  // Section: Core Competencies & ATS Keywords
  if (result.coreSkills.length > 0) {
    drawSectionHeading('Core Skills & ATS Keywords');
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9.8);
    pdf.setTextColor(30, 41, 59);
    const skillText = sanitizePdfText(result.coreSkills.join('  |  '));
    const skillLines = pdf.splitTextToSize(skillText, maxWidth);
    ensureSpace(skillLines.length * 14 + 12);
    pdf.text(skillLines, marginX, y);
    y += skillLines.length * 14 + 14;
  }

  // Section: Tailored High-Impact Experience Bullets
  drawSectionHeading('Tailored Experience Achievements');
  result.tailoredBullets.forEach((b) => {
    const cleanBullet = sanitizePdfText(b.rewrittenBullet);
    const bLines = pdf.splitTextToSize(cleanBullet, maxWidth - 14);
    ensureSpace(bLines.length * 14 + 10);

    pdf.setFillColor(30, 64, 175);
    pdf.circle(marginX + 3, y - 3.5, 2, 'F');

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(15, 23, 42);
    pdf.text(bLines, marginX + 12, y);
    y += bLines.length * 14 + 6;
  });

  const slug = sanitizePdfText(candidateName || 'ats-tailored')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const filename = `${slug || 'ats'}-tailored-resume.pdf`;
  const blob = pdf.output('blob');
  return { blob, filename };
}

export function exportCoverLetterPdf(options: {
  candidateName: string;
  contactLine: string;
  companyName: string;
  targetRole: string;
  pageSize: AtsPageSize;
  result: AtsTailorResult;
}): { blob: Blob; filename: string } {
  const { candidateName, contactLine, companyName, targetRole, pageSize, result } = options;
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: pageSize,
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const marginX = 54;
  const maxWidth = pageWidth - marginX * 2;
  let y = 56;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      pdf.addPage();
      y = 56;
    }
  };

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(18);
  pdf.setTextColor(15, 23, 42);
  pdf.text(sanitizePdfText(candidateName || 'Candidate Name'), marginX, y);
  y += 18;

  if (contactLine.trim()) {
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9.5);
    pdf.setTextColor(71, 85, 105);
    const cLines = pdf.splitTextToSize(sanitizePdfText(contactLine), maxWidth);
    pdf.text(cLines, marginX, y);
    y += cLines.length * 13 + 4;
  }

  pdf.setDrawColor(30, 64, 175);
  pdf.setLineWidth(1.5);
  pdf.line(marginX, y, pageWidth - marginX, y);
  y += 26;

  // Date & Role Line
  const todayStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.setTextColor(71, 85, 105);
  pdf.text(todayStr, marginX, y);
  y += 16;

  if (targetRole.trim() || companyName.trim()) {
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(15, 23, 42);
    pdf.text(
      sanitizePdfText(
        `Re: Application for ${targetRole || 'Target Position'}${
          companyName ? ` - ${companyName}` : ''
        }`
      ),
      marginX,
      y
    );
    y += 22;
  }

  const cl = result.coverLetter;
  const blocks = [
    cl.salutation,
    cl.openingParagraph,
    cl.bodyParagraph1,
    cl.bodyParagraph2,
    cl.closingParagraph,
  ];

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10.5);
  pdf.setTextColor(30, 41, 59);

  blocks.forEach((para) => {
    const clean = sanitizePdfText(para);
    if (!clean) return;
    const lines = pdf.splitTextToSize(clean, maxWidth);
    ensureSpace(lines.length * 15 + 14);
    pdf.text(lines, marginX, y);
    y += lines.length * 15 + 12;
  });

  y += 6;
  const signLines = sanitizePdfText(cl.signOff).split('\n');
  ensureSpace(signLines.length * 16 + 10);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(15, 23, 42);
  signLines.forEach((line) => {
    pdf.text(line, marginX, y);
    y += 16;
  });

  const slug = sanitizePdfText(companyName || candidateName || 'cover-letter')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const filename = `${slug || 'tailored'}-cover-letter.pdf`;
  const blob = pdf.output('blob');
  return { blob, filename };
}
