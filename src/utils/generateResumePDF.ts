import { jsPDF } from 'jspdf';
import {
  PROFILE,
  PROJECTS,
  SKILLS,
  EDUCATION,
  ACADEMIC_CREDENTIALS,
  ABOUT_INTRO,
  ABOUT_TECH_SPECIALIZATION,
  CAREER_OBJECTIVE
} from '../constants';
import { readTelemetryCache } from '../features/fallback/fallbackConfig';
import {
  computeLeftColumnWidth,
  computeStackedBarSegments,
  computeTagPillRows,
  formatDisplayUrl,
  LiveResumeTelemetry,
  mergeLiveTelemetry,
  RESUME_CERTIFICATIONS,
  RESUME_EXPERIENCE,
  sanitizePdfText,
  shouldStartNewPage
} from './resumeLayout';

const PALETTE = {
  ink: [23, 21, 17] as const,
  body: [54, 50, 43] as const,
  muted: [106, 98, 86] as const,
  rule: [220, 212, 198] as const,
  softBg: [247, 244, 238] as const,
  pillBg: [242, 237, 228] as const,
  pillBorder: [216, 208, 194] as const,
  accent: [232, 74, 42] as const,
  accentSoft: [253, 239, 235] as const,
  link: [34, 72, 128] as const,
  easy: [46, 148, 104] as const,
  medium: [217, 142, 34] as const,
  hard: [214, 62, 52] as const
};

const FETCH_TIMEOUT_MS = 2200;

async function fetchJsonQuick<T>(url: string): Promise<T | null> {
  if (typeof fetch !== 'function') return null;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Fetches live portfolio telemetry in parallel with tight timeout and gracefully
 * falls back to cached browser data so résumé downloads never stall or fail offline.
 */
export async function fetchLiveResumeTelemetry(): Promise<LiveResumeTelemetry> {
  const [dsaRes, cfRes, ghRes] = await Promise.allSettled([
    fetchJsonQuick<Parameters<typeof mergeLiveTelemetry>[0]>('/api/dsa-progress'),
    fetchJsonQuick<Parameters<typeof mergeLiveTelemetry>[1]>('/api/codeforces-progress'),
    fetchJsonQuick<Parameters<typeof mergeLiveTelemetry>[2]>('/api/github-contributions')
  ]);

  const dsaLive = dsaRes.status === 'fulfilled' ? dsaRes.value : null;
  const cfLive = cfRes.status === 'fulfilled' ? cfRes.value : null;
  const ghLive = ghRes.status === 'fulfilled' ? ghRes.value : null;

  const dsaFallback =
    dsaLive ??
    readTelemetryCache<Parameters<typeof mergeLiveTelemetry>[0]>('dsa')?.data ??
    null;
  const cfFallback =
    cfLive ??
    readTelemetryCache<Parameters<typeof mergeLiveTelemetry>[1]>('codeforces')?.data ??
    null;
  const ghFallback =
    ghLive ??
    readTelemetryCache<Parameters<typeof mergeLiveTelemetry>[2]>('github_summary')?.data ??
    null;

  return mergeLiveTelemetry(dsaFallback, cfFallback, ghFallback);
}

/**
 * Generates an executive, ATS-friendly A4 Curriculum Vitae PDF with vector AP monogram,
 * chapter-numbered headers, interactive PDF outline bookmarks, rounded tech pill tags,
 * academic progress bar, and optional live-synced telemetry visualizations.
 */
export function buildResumePDF(liveData?: LiveResumeTelemetry | null): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true
  });

  doc.setProperties({
    title: `${PROFILE.name} - Curriculum Vitae`,
    subject: 'AI & Intelligent Embedded Systems Engineering Resume',
    author: PROFILE.name,
    keywords:
      'Abhradeep Pal, AI, Machine Learning, Computer Vision, EfficientNet-B3, Embedded Systems, ESP32, Arduino, IoT, C++, DSA, Azure',
    creator: 'Abhradeep Pal Portfolio CV Engine v3'
  });

  const telemetry = liveData ?? mergeLiveTelemetry(null, null, null);
  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const margin = 15;
  const bottomMargin = 15;
  const contentWidth = pageWidth - margin * 2; // 180mm
  let y = 0;

  const setColor = (rgb: readonly [number, number, number]) => {
    doc.setTextColor(rgb[0], rgb[1], rgb[2]);
  };

  const setDraw = (rgb: readonly [number, number, number]) => {
    doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
  };

  const setFill = (rgb: readonly [number, number, number]) => {
    doc.setFillColor(rgb[0], rgb[1], rgb[2]);
  };

  const addBookmark = (label: string) => {
    try {
      const pageNumber = doc.getCurrentPageInfo().pageNumber;
      doc.outline.add(null, label, { pageNumber });
    } catch {
      // Gracefully skip outlines if viewer/environment lacks support
    }
  };

  const drawVectorApMonogram = (x: number, topY: number, size: number) => {
    // Obsidian architectural tile
    setFill(PALETTE.ink);
    doc.roundedRect(x, topY, size, size, 2.0, 2.0, 'F');

    // Subtle crisp inner hairline frame
    setDraw([58, 54, 48]);
    doc.setLineWidth(0.18);
    doc.roundedRect(x + 0.65, topY + 0.65, size - 1.3, size - 1.3, 1.4, 1.4, 'S');

    // Crisp vector AP mark centered inside emblem
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.2);
    setColor([243, 238, 229]);
    doc.text('AP', x + size * 0.48, topY + size * 0.67, { align: 'center' });

    // Signature vermilion micro period
    setFill(PALETTE.accent);
    doc.circle(x + size - 2.0, topY + size - 2.35, 0.72, 'F');
  };

  const drawRunningHeader = () => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    setColor(PALETTE.accent);
    doc.text('AP', margin, 11);
    setColor(PALETTE.muted);
    doc.text(
      sanitizePdfText(`  |  ${PROFILE.name.toUpperCase()}  |  CURRICULUM VITAE`),
      margin + 3.5,
      11
    );

    doc.setFont('helvetica', 'normal');
    doc.text(sanitizePdfText(PROFILE.email), pageWidth - margin, 11, { align: 'right' });

    setDraw(PALETTE.rule);
    doc.setLineWidth(0.24);
    doc.line(margin, 13, pageWidth - margin, 13);
    y = 18.6;
  };

  const ensureSpace = (neededHeight: number) => {
    if (shouldStartNewPage(y, neededHeight, pageHeight, bottomMargin)) {
      doc.addPage();
      drawRunningHeader();
    }
  };

  const drawSectionHeader = (
    chapter: string,
    title: string,
    bookmarkLabel?: string,
    spaceBefore = 4.2
  ) => {
    y += spaceBefore;
    ensureSpace(14);

    if (bookmarkLabel) {
      addBookmark(bookmarkLabel);
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    setColor(PALETTE.accent);
    const chLabel = `${chapter} /`;
    doc.text(chLabel, margin, y);

    const chW = doc.getTextWidth(chLabel);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    setColor(PALETTE.ink);
    doc.text(sanitizePdfText(title.toUpperCase()), margin + chW + 2.0, y);

    y += 1.85;
    setDraw(PALETTE.rule);
    doc.setLineWidth(0.26);
    doc.line(margin, y, pageWidth - margin, y);
    // Crisp short vermilion leading anchor segment
    setDraw(PALETTE.accent);
    doc.setLineWidth(0.6);
    doc.line(margin, y, margin + 12, y);
    y += 4.2;
  };

  const drawBulletList = (
    items: string[],
    fontSize = 8.0,
    lineHeight = 3.55,
    indent = 3.2
  ) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    setColor(PALETTE.body);

    for (const raw of items) {
      const text = sanitizePdfText(raw);
      const wrapped = doc.splitTextToSize(text, contentWidth - indent - 1.5);
      ensureSpace(wrapped.length * lineHeight + 1.4);

      setFill(PALETTE.accent);
      doc.circle(margin + 1.1, y - 0.95, 0.48, 'F');
      doc.text(wrapped, margin + indent, y);
      y += wrapped.length * lineHeight + 0.85;
    }
  };

  const drawPillRows = (
    labels: string[],
    startX: number,
    maxWidth: number,
    opts?: { fontSize?: number; pillHeight?: number; accentBg?: boolean }
  ) => {
    const fontSize = opts?.fontSize ?? 6.75;
    const pillHeight = opts?.pillHeight ?? 4.15;
    const padX = 2.0;
    const gapX = 1.5;
    const gapY = 1.35;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(fontSize);
    const rows = computeTagPillRows(labels, (t) => doc.getTextWidth(t), maxWidth, padX, gapX);

    rows.forEach((row) => {
      ensureSpace(pillHeight + gapY);
      row.forEach((pill) => {
        setFill(opts?.accentBg ? PALETTE.accentSoft : PALETTE.pillBg);
        setDraw(opts?.accentBg ? [242, 189, 177] : PALETTE.pillBorder);
        doc.setLineWidth(0.16);
        doc.roundedRect(startX + pill.xOffsetMm, y, pill.widthMm, pillHeight, 0.9, 0.9, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(fontSize);
        setColor(opts?.accentBg ? PALETTE.accent : PALETTE.body);
        doc.text(pill.label, startX + pill.xOffsetMm + pill.widthMm * 0.5, y + pillHeight - 1.3, {
          align: 'center'
        });
      });
      y += pillHeight + gapY;
    });
  };

  const drawLinkInline = (
    label: string,
    url: string,
    x: number,
    baselineY: number,
    fontSize = 7.9
  ): number => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    setColor(PALETTE.link);
    doc.textWithLink(label, x, baselineY, { url });
    return doc.getTextWidth(label);
  };

  // =========================================================================
  // PAGE 1 TOP BAR & EXECUTIVE HEADER WITH VECTOR AP MONOGRAM
  // =========================================================================
  setFill(PALETTE.accent);
  doc.rect(0, 0, pageWidth, 2.5, 'F');

  const headerTopY = 8.4;
  const monogramSize = 11.4;
  drawVectorApMonogram(margin, headerTopY, monogramSize);

  const nameX = margin + monogramSize + 3.6;
  y = headerTopY + 5.7;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(21.2);
  setColor(PALETTE.ink);
  doc.text(sanitizePdfText(PROFILE.name.toUpperCase()), nameX, y);

  // Right-aligned availability badge
  const badgeText = 'OPEN TO 2026-2027 INTERNSHIPS';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  const badgeW = doc.getTextWidth(badgeText) + 5.4;
  setFill(PALETTE.accentSoft);
  setDraw([242, 189, 177]);
  doc.setLineWidth(0.22);
  doc.roundedRect(pageWidth - margin - badgeW, headerTopY + 0.8, badgeW, 5.2, 1.0, 1.0, 'FD');
  setColor(PALETTE.accent);
  doc.text(badgeText, pageWidth - margin - badgeW * 0.5, headerTopY + 4.25, {
    align: 'center'
  });

  // Subtitle aligned cleanly with monogram baseline
  y = headerTopY + 10.6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  setColor(PALETTE.body);
  doc.text(sanitizePdfText(`${PROFILE.title}  |  ${PROFILE.subtitle}`), nameX, y);

  // Contact line (explicit mm gaps so jsPDF never collapses spaces)
  y += 5.4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.0);
  setColor(PALETTE.muted);
  const locText = sanitizePdfText(PROFILE.location);
  doc.text(locText, margin, y);
  let cx = margin + doc.getTextWidth(locText);

  setColor(PALETTE.rule);
  doc.text('|', cx + 2.6, y);
  cx += 5.4;

  const emailW = drawLinkInline(PROFILE.email, `mailto:${PROFILE.email}`, cx, y, 8.0);
  cx += emailW;

  setColor(PALETTE.rule);
  doc.setFontSize(8.0);
  doc.text('|', cx + 2.6, y);
  cx += 5.4;

  drawLinkInline('github.com/palabhradeep635-star', PROFILE.actualGithub, cx, y, 8.0);

  // Second clickable profile row
  y += 4.2;
  const profileLinks: Array<{ label: string; url: string }> = [
    { label: `LinkedIn: ${formatDisplayUrl(PROFILE.linkedin)}`, url: PROFILE.linkedin },
    { label: `LeetCode: ${formatDisplayUrl(PROFILE.leetcode)}`, url: PROFILE.leetcode },
    { label: `Codeforces: ${formatDisplayUrl(PROFILE.codeforces)}`, url: PROFILE.codeforces }
  ];
  let linkX = margin;
  profileLinks.forEach((item, idx) => {
    const w = drawLinkInline(item.label, item.url, linkX, y, 7.5);
    linkX += w;
    if (idx < profileLinks.length - 1) {
      setColor(PALETTE.rule);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.text('|', linkX + 2.6, y);
      linkX += 5.4;
    }
  });

  // Strong editorial rule
  y += 3.3;
  setDraw(PALETTE.ink);
  doc.setLineWidth(0.45);
  doc.line(margin, y, pageWidth - margin, y);
  y += 4.6;

  // Compact Key Snapshot Strip (live-enriched when telemetry responds!)
  const solvedLabel = telemetry.dsaTotal ? `${telemetry.dsaTotal}+` : '218+';
  const solvedSub = telemetry.syncedLive
    ? 'Live Solved (LC + lchub)'
    : 'Verified DSA Solutions';
  const fourthVal =
    telemetry.githubContributions && telemetry.githubContributions > 0
      ? String(telemetry.githubContributions)
      : '20';
  const fourthSub =
    telemetry.githubContributions && telemetry.githubContributions > 0
      ? `GitHub Contributions (${telemetry.githubRepos ?? '20+'} repos)`
      : 'Verified Certificates';

  const metrics = [
    { value: '8.135', label: 'B.E. CGPA (Sem 2: 8.22)' },
    { value: '54,306', label: 'PlantVillage Images (38 cls)' },
    { value: solvedLabel, label: solvedSub },
    { value: fourthVal, label: fourthSub }
  ];
  const cardGap = 3.0;
  const cardW = (contentWidth - cardGap * (metrics.length - 1)) / metrics.length;
  const cardH = 12.6;

  metrics.forEach((m, idx) => {
    const cxCard = margin + idx * (cardW + cardGap);
    setFill(PALETTE.softBg);
    setDraw(PALETTE.rule);
    doc.setLineWidth(0.2);
    doc.roundedRect(cxCard, y, cardW, cardH, 1.3, 1.3, 'FD');

    // Top micro accent tick
    setFill(idx === 0 || idx === 2 ? PALETTE.accent : PALETTE.ink);
    doc.rect(cxCard + 3.0, y, 7.5, 0.75, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.1);
    setColor(PALETTE.ink);
    doc.text(m.value, cxCard + 3.0, y + 6.0);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.25);
    setColor(PALETTE.muted);
    doc.text(sanitizePdfText(m.label), cxCard + 3.0, y + 10.0);
  });
  y += cardH + 2.2;

  // =========================================================================
  // 01 / PROFILE SUMMARY
  // =========================================================================
  drawSectionHeader('01', 'Profile Summary', 'Profile Summary', 3.4);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.25);
  setColor(PALETTE.body);
  const summaryLines = doc.splitTextToSize(
    sanitizePdfText(`${ABOUT_INTRO} ${ABOUT_TECH_SPECIALIZATION} ${CAREER_OBJECTIVE}`),
    contentWidth - 0.5
  );
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 3.75 + 2.1;

  // Core focus pills right under summary
  drawPillRows(
    [
      'Computer Vision (EfficientNet-B3)',
      'Edge AI & IoT (ESP32 / Arduino)',
      'Embedded C++ & Telemetry',
      'DSA in C++17',
      'Azure Cloud AI'
    ],
    margin,
    contentWidth,
    { fontSize: 6.7, pillHeight: 4.3, accentBg: true }
  );

  // =========================================================================
  // 02 / EDUCATION & ACADEMIC CREDENTIALS
  // =========================================================================
  drawSectionHeader('02', 'Education & Academic Credentials', 'Education', 5.2);
  EDUCATION.forEach((edu, eduIdx) => {
    const rightMeta = sanitizePdfText(`${edu.period}  |  ${edu.metricType}: ${edu.metricValue}`);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.9);
    const rightW = doc.getTextWidth(rightMeta);
    const leftMaxW = computeLeftColumnWidth(contentWidth, rightW, 6);

    const degreeLines = doc.splitTextToSize(sanitizePdfText(edu.degree), leftMaxW);
    ensureSpace(degreeLines.length * 3.8 + edu.highlights.length * 3.55 + 7);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.95);
    setColor(PALETTE.ink);
    doc.text(degreeLines, margin, y);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.9);
    setColor(PALETTE.accent);
    doc.text(rightMeta, pageWidth - margin, y, { align: 'right' });

    y += degreeLines.length * 3.75 + 0.3;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.95);
    setColor(PALETTE.muted);
    const instLine = sanitizePdfText(`${edu.institution}  |  ${edu.location}`);
    doc.text(instLine, margin, y);

    // Subtle CGPA progress bar for Chandigarh University (8.135 / 10)
    if (eduIdx === 0) {
      const barW = 24;
      const barH = 1.65;
      const bx = pageWidth - margin - barW - 15.5;
      const by = y - 1.9;
      setFill(PALETTE.pillBg);
      doc.roundedRect(bx, by, barW, barH, 0.7, 0.7, 'F');
      setFill(PALETTE.accent);
      doc.roundedRect(bx, by, barW * 0.8135, barH, 0.7, 0.7, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.1);
      setColor(PALETTE.muted);
      doc.text('8.135 / 10', pageWidth - margin, y - 0.35, { align: 'right' });
    }

    y += 3.8;
    drawBulletList(edu.highlights, 7.85, 3.45, 3.2);
    y += 1.2;
  });

  // Entrance Exam Highlight
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.85);
  setColor(PALETTE.body);
  setFill(PALETTE.accent);
  doc.circle(margin + 1.1, y - 0.95, 0.48, 'F');
  doc.text(sanitizePdfText(ACADEMIC_CREDENTIALS.entranceExam), margin + 3.2, y);
  y += 3.6;

  // =========================================================================
  // 03 / TECHNICAL SKILLS (Single-line precision rows)
  // =========================================================================
  drawSectionHeader('03', 'Technical Skills', 'Technical Skills', 3.4);
  const labelColW = 42;
  SKILLS.forEach((group) => {
    const itemsText = sanitizePdfText(group.items.join(', '));
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.85);
    const wrapped = doc.splitTextToSize(itemsText, contentWidth - labelColW);
    ensureSpace(wrapped.length * 3.6 + 2.0);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.0);
    setColor(PALETTE.ink);
    doc.text(sanitizePdfText(group.category), margin, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.85);
    setColor(PALETTE.body);
    doc.text(wrapped, margin + labelColW, y);

    y += Math.max(1, wrapped.length) * 3.7 + 1.3;
  });

  const toolsRow = sanitizePdfText(
    'C++17, Python, Java, C, SQL / PostgreSQL, MicroPython, TypeScript, React, Express'
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.85);
  const toolLines = doc.splitTextToSize(toolsRow, contentWidth - labelColW);
  ensureSpace(toolLines.length * 3.6 + 2.0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.0);
  setColor(PALETTE.ink);
  doc.text('Languages & Stack', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.85);
  setColor(PALETTE.body);
  doc.text(toolLines, margin + labelColW, y);
  y += toolLines.length * 3.7 + 1.4;

  // =========================================================================
  // 04 / LEADERSHIP & FIELD EXPERIENCE
  // =========================================================================
  drawSectionHeader('04', 'Leadership & Field Experience', 'Experience & Leadership', 3.4);
  RESUME_EXPERIENCE.forEach((exp) => {
    const rightMeta = sanitizePdfText(exp.period);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.9);
    const rightW = doc.getTextWidth(rightMeta);
    const leftMaxW = computeLeftColumnWidth(contentWidth, rightW, 6);
    const titleLines = doc.splitTextToSize(
      sanitizePdfText(`${exp.role}  -  ${exp.organization}`),
      leftMaxW
    );
    const summaryWrap = doc.splitTextToSize(sanitizePdfText(exp.summary), contentWidth - 0.5);

    ensureSpace(titleLines.length * 3.8 + summaryWrap.length * 3.55 + exp.highlights.length * 3.8 + 4);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.75);
    setColor(PALETTE.ink);
    doc.text(titleLines, margin, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.9);
    setColor(PALETTE.muted);
    doc.text(rightMeta, pageWidth - margin, y, { align: 'right' });
    y += titleLines.length * 3.7 + 0.35;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.9);
    setColor(PALETTE.body);
    doc.text(summaryWrap, margin, y);
    y += summaryWrap.length * 3.45 + 0.9;

    drawBulletList(exp.highlights, 7.8, 3.4, 3.2);
    y += 1.4;
  });

  // Key Highlights & Achievements block balancing Page 1 cleanly
  drawSectionHeader('05', 'Key Highlights & Achievements', 'Highlights', 2.8);
  drawBulletList(
    [
      'Patent Application Filed (2026): Smart Wardrobe System combining ESP32, MicroPython, RFID tracking, and automated compartment sensing.',
      'Cloud & AI Credentials: Microsoft Azure Fundamentals (AZ-900, Score 742) and Azure AI Fundamentals (AI-900), plus 18 additional verified certificates.',
      'Applied Vision Benchmark: Partitioned and trained EfficientNet-B3 (260 x 260) on 54,306 PlantVillage foliar images across 38 disease categories.',
      'Algorithmic Consistency: 218+ verified solutions maintained in C++17 across LeetCode, Codeforces, CodeChef, and HackerRank (4* Gold 30 Days of Code).',
      'Commercial Execution: Led Team Zevrae B2C-to-B2B pivot, fulfilling 5,000+ apparel units across institutional orders.'
    ],
    7.85,
    3.5,
    3.2
  );

  // =========================================================================
  // PAGE 2: PROJECTS (WITH TAG PILLS), CERTIFICATIONS & LIVE DSA BAR
  // =========================================================================
  doc.addPage();
  drawRunningHeader();

  // 06 / SELECTED ENGINEERING PROJECTS & RESEARCH
  drawSectionHeader('06', 'Selected Engineering Projects & Research', 'Engineering Projects', 0.5);
  PROJECTS.forEach((proj, idx) => {
    const isFlagship = idx <= 1;
    const focusShort = sanitizePdfText(proj.focus.split('·')[0] || proj.focus);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.1);
    const rightW = doc.getTextWidth(focusShort.toUpperCase());
    const innerX = isFlagship ? margin + 3.2 : margin;
    const innerW = isFlagship ? contentWidth - 3.2 : contentWidth;
    const leftMaxW = computeLeftColumnWidth(innerW, rightW, 6);

    const titleLines = doc.splitTextToSize(sanitizePdfText(proj.title), leftMaxW);
    const descLines = doc.splitTextToSize(sanitizePdfText(proj.description), innerW - 0.5);
    const impactLines = doc.splitTextToSize(
      sanitizePdfText(`Outcome: ${proj.impact}`),
      innerW - 3.5
    );

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.6);
    const pillRowCount = computeTagPillRows(
      proj.tech,
      (t) => doc.getTextWidth(t),
      innerW,
      1.9,
      1.5
    ).length;

    const blockHeight =
      titleLines.length * 3.8 +
      descLines.length * 3.5 +
      impactLines.length * 3.45 +
      pillRowCount * 5.2 +
      5.5;

    ensureSpace(blockHeight);
    const blockStartY = y - 2.6;

    // Title row
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.95);
    setColor(PALETTE.ink);
    doc.text(titleLines, innerX, y);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.05);
    setColor(PALETTE.accent);
    doc.text(focusShort.toUpperCase(), pageWidth - margin, y, { align: 'right' });

    y += titleLines.length * 3.7 + 0.4;

    // Description
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.85);
    setColor(PALETTE.body);
    doc.text(descLines, innerX, y);
    y += descLines.length * 3.45 + 0.85;

    // Outcome line
    setFill(PALETTE.accent);
    doc.circle(innerX + 1.1, y - 0.9, 0.46, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.75);
    setColor(PALETTE.ink);
    doc.text(impactLines, innerX + 3.0, y);
    y += impactLines.length * 3.4 + 1.3;

    // Clean wrapped Tech Stack Pill Tags
    drawPillRows(proj.tech, innerX, innerW, { fontSize: 6.4, pillHeight: 3.9 });

    // Subtle left vermilion accent rail for flagship entries
    if (isFlagship) {
      setFill(PALETTE.accent);
      doc.rect(margin, blockStartY, 1.05, Math.max(8, y - blockStartY - 1.2), 'F');
    }

    y += 1.4;

    if (idx < PROJECTS.length - 1) {
      setDraw(PALETTE.rule);
      doc.setLineWidth(0.15);
      doc.line(margin, y, pageWidth - margin, y);
      y += 3.5;
    }
  });

  // 07 / VERIFIED CERTIFICATIONS & CREDENTIALS (2-Column Grid)
  drawSectionHeader(
    '07',
    'Verified Certifications & Credentials (20 Total)',
    'Certifications',
    3.6
  );

  const certColGap = 6;
  const certColW = (contentWidth - certColGap) / 2;

  for (let i = 0; i < RESUME_CERTIFICATIONS.length; i += 2) {
    const left = RESUME_CERTIFICATIONS[i];
    const right = RESUME_CERTIFICATIONS[i + 1];

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.1);
    const leftDetail = doc.splitTextToSize(
      sanitizePdfText(`${left.issuer} (${left.date}) - ${left.detail}`),
      certColW - 2.5
    );
    const rightDetail = right
      ? doc.splitTextToSize(
          sanitizePdfText(`${right.issuer} (${right.date}) - ${right.detail}`),
          certColW - 2.5
        )
      : [];

    const rowHeight = Math.max(leftDetail.length, rightDetail.length) * 3.25 + 5.2;
    ensureSpace(rowHeight);

    // Left cell
    if (left.featured) {
      setFill(PALETTE.accent);
      doc.rect(margin, y - 2.5, 0.9, rowHeight - 2.0, 'F');
    }
    const lx = left.featured ? margin + 2.3 : margin;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.85);
    setColor(PALETTE.ink);
    doc.text(sanitizePdfText(left.title), lx, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.05);
    setColor(PALETTE.muted);
    doc.text(leftDetail, lx, y + 3.2);

    // Right cell
    if (right) {
      const rxBase = margin + certColW + certColGap;
      if (right.featured) {
        setFill(PALETTE.accent);
        doc.rect(rxBase, y - 2.5, 0.9, rowHeight - 2.0, 'F');
      }
      const rx = right.featured ? rxBase + 2.3 : rxBase;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.85);
      setColor(PALETTE.ink);
      doc.text(sanitizePdfText(right.title), rx, y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.05);
      setColor(PALETTE.muted);
      doc.text(rightDetail, rx, y + 3.2);
    }

    y += rowHeight;
  }

  // Clickable verification footnote
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.3);
  setColor(PALETTE.muted);
  const verifyPrefix = 'Full certificate archive: ';
  doc.text(verifyPrefix, margin, y + 0.4);
  drawLinkInline(
    formatDisplayUrl(`${PROFILE.linkedin}details/certifications/`),
    `${PROFILE.linkedin}details/certifications/`,
    margin + doc.getTextWidth(verifyPrefix),
    y + 0.4,
    7.3
  );
  y += 5.0;

  // 08 / COMPETITIVE PROGRAMMING & LIVE TELEMETRY CARD
  drawSectionHeader(
    '08',
    'Competitive Programming & Coding Archive',
    'Competitive Programming',
    1.5
  );

  const hasBreakdown =
    telemetry.easySolved !== null &&
    telemetry.mediumSolved !== null &&
    telemetry.hardSolved !== null &&
    telemetry.easySolved + telemetry.mediumSolved + telemetry.hardSolved > 0;
  const hasTopics = telemetry.topTopics.length > 0;
  const cardHeight = 13.6 + (hasBreakdown ? 8.8 : 0) + (hasTopics ? 4.4 : 0);

  ensureSpace(cardHeight + 2);
  setFill(PALETTE.softBg);
  setDraw(PALETTE.rule);
  doc.setLineWidth(0.22);
  doc.roundedRect(margin, y, contentWidth, cardHeight, 1.3, 1.3, 'FD');

  // Card header + live/verified badge
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.0);
  setColor(PALETTE.ink);
  const cpHeadline = telemetry.dsaTotal
    ? `${telemetry.dsaTotal}+ Verified Algorithmic Solutions  |  C++17 Data Structures & Complexity Archive`
    : '218+ Verified Algorithmic Solutions  |  C++17 Data Structures & Complexity Archive';
  doc.text(sanitizePdfText(cpHeadline), margin + 3.5, y + 4.9);

  const syncText = telemetry.syncedLive ? 'LIVE TELEMETRY' : 'PORTFOLIO VERIFIED';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(5.9);
  const syncW = doc.getTextWidth(syncText) + 4.2;
  setFill(telemetry.syncedLive ? PALETTE.accentSoft : PALETTE.pillBg);
  setDraw(telemetry.syncedLive ? [242, 189, 177] : PALETTE.pillBorder);
  doc.setLineWidth(0.16);
  doc.roundedRect(pageWidth - margin - 3.5 - syncW, y + 1.9, syncW, 3.9, 0.8, 0.8, 'FD');
  setColor(telemetry.syncedLive ? PALETTE.accent : PALETTE.muted);
  doc.text(syncText, pageWidth - margin - 3.5 - syncW * 0.5, y + 4.55, {
    align: 'center'
  });

  let innerCardY = y + 9.2;

  // Stacked Easy / Medium / Hard progress bar (only when live counts are available)
  if (hasBreakdown) {
    const barW = contentWidth - 7;
    const barH = 2.4;
    const segs = computeStackedBarSegments(
      telemetry.easySolved!,
      telemetry.mediumSolved!,
      telemetry.hardSolved!,
      barW
    );
    let sx = margin + 3.5;
    segs.forEach((seg) => {
      const color =
        seg.key === 'easy'
          ? PALETTE.easy
          : seg.key === 'medium'
            ? PALETTE.medium
            : PALETTE.hard;
      setFill(color);
      doc.rect(sx, innerCardY - 1.6, seg.widthMm, barH, 'F');
      sx += seg.widthMm;
    });

    innerCardY += 3.9;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.85);
    setColor(PALETTE.muted);
    const breakdownText = sanitizePdfText(
      `Easy: ${telemetry.easySolved}   |   Medium: ${telemetry.mediumSolved}   |   Hard: ${telemetry.hardSolved}` +
        (telemetry.dsaMaxStreak ? `   |   Max Streak: ${telemetry.dsaMaxStreak}d` : '') +
        (telemetry.cfRating ? `   |   Codeforces Rating: ${telemetry.cfRating}` : '')
    );
    doc.text(breakdownText, margin + 3.5, innerCardY);
    innerCardY += 4.2;
  }

  if (hasTopics) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(6.85);
    setColor(PALETTE.muted);
    doc.text(
      sanitizePdfText(`Top solved topics: ${telemetry.topTopics.join(', ')}`),
      margin + 3.5,
      innerCardY
    );
    innerCardY += 4.1;
  }

  // Clickable judge links strip
  const judgeLinks: Array<{ label: string; url: string }> = [
    { label: 'lchub (GitHub)', url: PROFILE.lchub },
    { label: 'LeetCode', url: PROFILE.leetcode },
    { label: 'Codeforces', url: PROFILE.codeforces },
    { label: 'CodeChef', url: PROFILE.codechef },
    { label: 'HackerRank', url: PROFILE.hackerrank }
  ];
  let jx = margin + 3.5;
  judgeLinks.forEach((j, idx) => {
    const w = drawLinkInline(j.label, j.url, jx, innerCardY + 0.6, 7.5);
    jx += w;
    if (idx < judgeLinks.length - 1) {
      setColor(PALETTE.muted);
      doc.setFontSize(7.5);
      doc.text('|', jx + 2.6, innerCardY + 0.6);
      jx += 5.4;
    }
  });

  // =========================================================================
  // RUNNING FOOTER ON EVERY PAGE (EXACT PAGE X OF Y)
  // =========================================================================
  const totalPages = doc.getNumberOfPages();
  const stampDate = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric'
  }).format(new Date());

  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    const footerY = pageHeight - 8.5;

    setDraw(PALETTE.rule);
    doc.setLineWidth(0.22);
    doc.line(margin, footerY - 3.6, pageWidth - margin, footerY - 3.6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.1);
    setColor(PALETTE.muted);
    doc.text(
      sanitizePdfText(
        `${PROFILE.name}  |  Curriculum Vitae  |  ${telemetry.syncedLive ? 'Live-synced' : 'Verified'} ${stampDate}`
      ),
      margin,
      footerY
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, footerY, {
      align: 'right'
    });
  }

  return doc;
}

export const downloadResumePDF = async (): Promise<void> => {
  const liveData = await fetchLiveResumeTelemetry();
  const doc = buildResumePDF(liveData);
  doc.save('Abhradeep_Pal_Resume.pdf');
};

export const generateResumePDF = downloadResumePDF;
