import { jsPDF } from 'jspdf';
import { PROFILE, CAREER_OBJECTIVE, ABOUT_INTRO, ABOUT_TECH_SPECIALIZATION, SKILLS, PROJECTS, EDUCATION } from '../constants';

export const downloadResumePDF = () => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  let y = 18;

  // Header Background Banner
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 36, 'F');

  // Title & Name
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(PROFILE.name.toUpperCase(), margin, y);

  y += 6;
  doc.setTextColor(56, 189, 248); // cyan-400
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(PROFILE.title.toUpperCase(), margin, y);

  y += 5;
  doc.setTextColor(203, 213, 225); // slate-300
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`${PROFILE.subtitle}  |  ${PROFILE.location}`, margin, y);

  // Right Side Contact Info
  doc.setTextColor(226, 232, 240);
  doc.setFontSize(7.5);
  const contactLines = [
    `Email: ${PROFILE.email}`,
    `GitHub: github.com/palabhradeep635-star`,
    `LinkedIn: linkedin.com/in/abhradeep-pal-14ab8637a`,
    `LeetCode: leetcode.com/u/abhradeep06`,
    `Codeforces: codeforces.com/profile/Abhradeep_06`
  ];
  let contactY = 11;
  contactLines.forEach(line => {
    doc.text(line, pageWidth - margin, contactY, { align: 'right' });
    contactY += 4.5;
  });

  y = 44; // Start content below header

  const drawSectionHeader = (title: string) => {
    doc.setFillColor(2, 132, 199); // Cyan pill
    doc.rect(margin, y, 3, 5, 'F');
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(title.toUpperCase(), margin + 6, y + 4);
    
    // Bottom thin divider
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.line(margin, y + 7, pageWidth - margin, y + 7);
    y += 11;
  };

  // 1. Executive Summary
  drawSectionHeader('Executive Summary');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const summaryText = `${CAREER_OBJECTIVE}\n\n${ABOUT_INTRO} ${ABOUT_TECH_SPECIALIZATION}`;
  const splitSummary = doc.splitTextToSize(summaryText, pageWidth - margin * 2);
  doc.text(splitSummary, margin, y);
  y += splitSummary.length * 3.8 + 4;

  // 2. Technical Skills & Arsenal
  drawSectionHeader('Technical Skills & Core Arsenal');
  doc.setFontSize(8.5);
  SKILLS.forEach(skillCat => {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(`${skillCat.category}:`, margin, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    const itemsText = skillCat.items.join('  •  ');
    const splitItems = doc.splitTextToSize(itemsText, pageWidth - margin * 2 - 45);
    doc.text(splitItems, margin + 45, y);
    y += Math.max(splitItems.length * 4, 4.5) + 1.5;
  });
  y += 2;

  // 3. Competitive Programming & Telemetry
  drawSectionHeader('Competitive Programming & Algorithmic Telemetry');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  const cpStats = [
    "• LeetCode: 100+ Solved problems spanning Array, Sorting, Math, Hash Table, Two Pointers & Simulation.",
    "• Codeforces: Competitive rank telemetry (Handle: Abhradeep_06) with real-time AC submissions.",
    "• Competitive Entrance Exam: Scored 97.927 percentile in nationwide competitive engineering entrance test."
  ];
  cpStats.forEach(stat => {
    doc.text(stat, margin, y);
    y += 4.5;
  });
  y += 2;

  // 4. Featured Engineering Projects
  drawSectionHeader('Featured Engineering Projects');
  
  PROJECTS.slice(0, 4).forEach((proj) => {
    if (y > pageHeight - 35) {
      doc.addPage();
      y = 18;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(proj.title, margin, y);
    
    // Tech stack on right
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(2, 132, 199);
    const techStr = proj.tech.slice(0, 4).join(', ');
    doc.text(`[${techStr}]`, pageWidth - margin, y, { align: 'right' });

    y += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    const descText = doc.splitTextToSize(proj.description, pageWidth - margin * 2);
    doc.text(descText, margin, y);
    y += descText.length * 3.8 + 1;

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.8);
    doc.setTextColor(15, 23, 42);
    doc.text(`Impact: ${proj.impact}`, margin + 2, y);
    y += 5.5;
  });

  y += 2;

  // 5. Education & Academic Background
  if (y > pageHeight - 45) {
    doc.addPage();
    y = 18;
  }
  
  drawSectionHeader('Education & Academic Background');
  EDUCATION.forEach(edu => {
    if (y > pageHeight - 25) {
      doc.addPage();
      y = 18;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(edu.degree, margin, y);
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(2, 132, 199);
    doc.text(`${edu.metricType}: ${edu.metricValue}`, pageWidth - margin, y, { align: 'right' });

    y += 4;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(`${edu.institution} (${edu.period}) — ${edu.location}`, margin, y);
    
    y += 5;
  });

  // Footer stamp across all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(`Abhradeep Pal — Portfolio Curriculum Vitae | AI & Embedded Systems Specialist`, margin, pageHeight - 7);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 7, { align: 'right' });
  }

  // Save PDF file
  doc.save('Abhradeep_Pal_Resume.pdf');
};
