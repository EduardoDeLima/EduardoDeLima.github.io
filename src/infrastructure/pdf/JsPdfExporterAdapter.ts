import { jsPDF } from 'jspdf';
import type { PdfExporterPort, PdfExportRequest } from '../../application/ports/Ports';

interface Palette {
  readonly primary: readonly [number, number, number];
  readonly accent: readonly [number, number, number];
  readonly ink: readonly [number, number, number];
  readonly muted: readonly [number, number, number];
  readonly rule: readonly [number, number, number];
  readonly headingFont: 'times' | 'helvetica';
  readonly bodyFont: 'times' | 'helvetica';
}

const PALETTES: Record<PdfExportRequest['template'], Palette> = {
  executive: {
    primary: [22, 35, 56],
    accent: [184, 138, 30],
    ink: [30, 41, 59],
    muted: [82, 96, 117],
    rule: [226, 229, 235],
    headingFont: 'times',
    bodyFont: 'helvetica',
  },
  'ats-minimal': {
    primary: [17, 24, 39],
    accent: [17, 24, 39],
    ink: [17, 24, 39],
    muted: [75, 85, 99],
    rule: [209, 213, 219],
    headingFont: 'helvetica',
    bodyFont: 'helvetica',
  },
  'us-resume': {
    primary: [15, 23, 42],
    accent: [15, 23, 42],
    ink: [17, 24, 39],
    muted: [71, 85, 105],
    rule: [51, 65, 85],
    headingFont: 'times',
    bodyFont: 'times',
  },
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

export class JsPdfExporterAdapter implements PdfExporterPort {
  public export(request: PdfExportRequest): void {
    const { curriculum, locale, template, activeAreaNames, contactVisibility, sectionLabels } =
      request;
    const isUsResume = template === 'us-resume';
    const palette = PALETTES[template];
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: isUsResume ? 'letter' : 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const marginX = isUsResume ? 14 : 18;
    const marginTop = isUsResume ? 13 : 18;
    const marginBottom = isUsResume ? 12 : 16;
    const contentWidth = pageWidth - marginX * 2;
    let cursorY = marginTop;

    const ensureSpace = (neededMm: number): void => {
      if (cursorY + neededMm > pageHeight - marginBottom) {
        doc.addPage();
        cursorY = marginTop;
      }
    };

    const drawSectionHeader = (title: string): void => {
      ensureSpace(isUsResume ? 11 : 14);
      cursorY += isUsResume ? 3 : 4;
      doc.setFont(palette.headingFont, 'bold');
      doc.setFontSize(isUsResume ? 10.5 : 12);
      doc.setTextColor(...palette.primary);
      doc.text(isUsResume ? title.toUpperCase() : title, marginX, cursorY);
      cursorY += isUsResume ? 1.5 : 2;
      doc.setDrawColor(...palette.accent);
      doc.setLineWidth(template === 'executive' ? 0.5 : 0.3);
      doc.line(marginX, cursorY, marginX + contentWidth, cursorY);
      cursorY += isUsResume ? 4.2 : 5;
    };

    const writeWrapped = (
      text: string,
      options: {
        font?: 'helvetica' | 'times';
        style?: 'normal' | 'bold' | 'italic';
        size?: number;
        color?: readonly [number, number, number];
        indent?: number;
        lineHeight?: number;
        align?: 'left' | 'center';
      } = {},
    ): void => {
      const font = options.font ?? palette.bodyFont;
      const style = options.style ?? 'normal';
      const size = options.size ?? (isUsResume ? 9.3 : 9.5);
      const color = options.color ?? palette.ink;
      const indent = options.indent ?? 0;
      const lineHeight = options.lineHeight ?? (isUsResume ? 3.9 : 4.4);
      const align = options.align ?? 'left';

      doc.setFont(font, style);
      doc.setFontSize(size);
      doc.setTextColor(...color);
      const lines = doc.splitTextToSize(text, contentWidth - indent) as string[];
      for (const line of lines) {
        ensureSpace(lineHeight + 1);
        if (align === 'center') {
          doc.text(line, pageWidth / 2, cursorY, { align: 'center' });
        } else {
          doc.text(line, marginX + indent, cursorY);
        }
        cursorY += lineHeight;
      }
    };

    // Build visible contact items
    const contactParts: string[] = [];
    const { contact } = curriculum.profile;
    if (contactVisibility.location) {
      contactParts.push(contact.location.resolve(locale));
    }
    if (contactVisibility.phone && contact.phone) {
      contactParts.push(contact.phone);
    }
    if (contactVisibility.email && contact.email) {
      contactParts.push(contact.email);
    }
    if (contactVisibility.linkedin && contact.linkedin) {
      contactParts.push(contact.linkedin.replace(/^https?:\/\/(www\.)?/, ''));
    }
    if (contactVisibility.github && contact.github) {
      contactParts.push(contact.github.replace(/^https?:\/\/(www\.)?/, ''));
    }
    if (contactVisibility.scholar && contact.scholar) {
      contactParts.push('Google Scholar');
    }
    if (contactVisibility.lattes && contact.lattes) {
      contactParts.push(contact.lattes.replace(/^https?:\/\/(www\.)?/, ''));
    }

    // Header
    if (isUsResume) {
      // Classic American Resume (Harvard / US ATS Letter) centered masthead
      doc.setFont(palette.headingFont, 'bold');
      doc.setFontSize(17.5);
      doc.setTextColor(...palette.primary);
      doc.text(curriculum.profile.fullName, pageWidth / 2, cursorY, { align: 'center' });
      cursorY += 5.2;

      if (contactParts.length > 0) {
        writeWrapped(contactParts.join('  |  '), {
          size: 8.6,
          color: palette.muted,
          lineHeight: 3.7,
          align: 'center',
        });
      }

      writeWrapped(curriculum.profile.headline.resolve(locale), {
        size: 9,
        style: 'italic',
        color: palette.muted,
        lineHeight: 3.8,
        align: 'center',
      });

      if (activeAreaNames.length > 0) {
        writeWrapped(`${sectionLabels.focusPrefix ?? 'Focus'}: ${activeAreaNames.join(' · ')}`, {
          size: 8.4,
          style: 'bold',
          color: palette.primary,
          lineHeight: 3.6,
          align: 'center',
        });
      }
    } else {
      if (template === 'executive') {
        doc.setFillColor(...palette.primary);
        doc.rect(0, 0, pageWidth, 4.5, 'F');
      }

      doc.setFont(palette.headingFont, 'bold');
      doc.setFontSize(20);
      doc.setTextColor(...palette.primary);
      doc.text(curriculum.profile.fullName, marginX, cursorY);
      cursorY += 6;

      writeWrapped(curriculum.profile.headline.resolve(locale), {
        size: 10,
        color: palette.muted,
        lineHeight: 4.6,
      });

      if (contactParts.length > 0) {
        cursorY += 1;
        writeWrapped(contactParts.join('  ·  '), {
          size: 8.5,
          color: palette.muted,
          lineHeight: 4,
        });
      }

      if (activeAreaNames.length > 0) {
        cursorY += 1;
        writeWrapped(`${sectionLabels.focusPrefix ?? 'Focus'}: ${activeAreaNames.join(' · ')}`, {
          size: 8.5,
          style: 'bold',
          color: palette.accent,
          lineHeight: 4,
        });
      }
    }

    // Summary
    if (curriculum.profile.summaryParagraphs.length > 0) {
      drawSectionHeader(sectionLabels.summary ?? 'Summary');
      for (const paragraph of curriculum.profile.summaryParagraphs) {
        writeWrapped(paragraph.resolve(locale), {
          size: isUsResume ? 9.1 : 9.2,
          lineHeight: isUsResume ? 3.8 : 4.3,
        });
        cursorY += isUsResume ? 1 : 1.5;
      }
    }

    // Experience
    if (curriculum.experiences.length > 0) {
      drawSectionHeader(sectionLabels.experience ?? 'Professional Experience');
      for (const exp of curriculum.experiences) {
        ensureSpace(isUsResume ? 13 : 16);
        const roleText = exp.role.resolve(locale);
        const periodText = exp.period.format(locale);

        doc.setFont(palette.bodyFont, 'bold');
        doc.setFontSize(isUsResume ? 9.8 : 10);
        doc.setTextColor(...palette.primary);
        doc.text(roleText, marginX, cursorY);

        doc.setFont(palette.bodyFont, 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(...palette.muted);
        doc.text(periodText, marginX + contentWidth, cursorY, { align: 'right' });
        cursorY += isUsResume ? 3.8 : 4.3;

        writeWrapped(
          `${exp.organization.resolve(locale)}  ·  ${exp.location.resolve(locale)}`,
          {
            size: isUsResume ? 8.8 : 9,
            style: 'italic',
            color: palette.muted,
            lineHeight: isUsResume ? 3.7 : 4.1,
          },
        );

        writeWrapped(exp.description.resolve(locale), {
          size: isUsResume ? 9 : 9.2,
          lineHeight: isUsResume ? 3.8 : 4.2,
        });

        for (const hl of exp.highlights) {
          writeWrapped(`•  ${hl.resolve(locale)}`, {
            size: isUsResume ? 8.8 : 8.8,
            indent: 3,
            lineHeight: isUsResume ? 3.7 : 4.1,
          });
        }
        cursorY += isUsResume ? 1.8 : 2.5;
      }
    }

    // Education
    if (curriculum.education.length > 0) {
      drawSectionHeader(sectionLabels.education ?? 'Education');
      for (const edu of curriculum.education) {
        ensureSpace(isUsResume ? 10 : 13);
        doc.setFont(palette.bodyFont, 'bold');
        doc.setFontSize(isUsResume ? 9.5 : 9.8);
        doc.setTextColor(...palette.primary);
        doc.text(edu.degree.resolve(locale), marginX, cursorY);

        doc.setFont(palette.bodyFont, 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(...palette.muted);
        doc.text(edu.period.format(locale), marginX + contentWidth, cursorY, { align: 'right' });
        cursorY += isUsResume ? 3.7 : 4.2;

        writeWrapped(edu.institution.resolve(locale), {
          size: isUsResume ? 8.8 : 9,
          color: palette.muted,
          lineHeight: isUsResume ? 3.6 : 4,
        });

        if (edu.thesis) {
          writeWrapped(edu.thesis.resolve(locale), {
            size: 8.5,
            style: 'italic',
            color: palette.ink,
            lineHeight: isUsResume ? 3.6 : 4,
          });
        }
        cursorY += isUsResume ? 1.3 : 2;
      }
    }

    // Skills
    if (curriculum.skillGroups.length > 0) {
      drawSectionHeader(sectionLabels.skills ?? 'Technical Skills');
      for (const group of curriculum.skillGroups) {
        ensureSpace(7);
        writeWrapped(`${group.name.resolve(locale)}: ${group.items.join(', ')}`, {
          size: isUsResume ? 8.8 : 9,
          lineHeight: isUsResume ? 3.7 : 4.2,
        });
        cursorY += isUsResume ? 0.6 : 1;
      }
    }

    // Projects (before certifications in US Resume for stronger technical impact)
    const renderProjects = (): void => {
      if (curriculum.projects.length === 0) return;
      drawSectionHeader(sectionLabels.projects ?? 'Selected Projects');
      for (const proj of curriculum.projects) {
        ensureSpace(10);
        writeWrapped(`${proj.title.resolve(locale)} · ${proj.role.resolve(locale)}`, {
          size: isUsResume ? 9.2 : 9.5,
          style: 'bold',
          color: palette.primary,
          lineHeight: isUsResume ? 3.8 : 4.2,
        });
        writeWrapped(proj.description.resolve(locale), {
          size: isUsResume ? 8.8 : 8.9,
          lineHeight: isUsResume ? 3.7 : 4.1,
        });
        if (proj.technologies.length > 0) {
          writeWrapped(proj.technologies.join(' · '), {
            size: 8.2,
            color: palette.muted,
            lineHeight: 3.5,
          });
        }
        cursorY += isUsResume ? 1.2 : 1.8;
      }
    };

    const renderCertifications = (): void => {
      if (curriculum.certifications.length === 0) return;
      drawSectionHeader(sectionLabels.certifications ?? 'Certifications');
      for (const cert of curriculum.certifications) {
        ensureSpace(6.5);
        const credSuffix =
          !isUsResume && cert.credentialId ? ` · ID: ${cert.credentialId}` : '';
        writeWrapped(
          `${cert.title.resolve(locale)} — ${cert.issuer} (${cert.issuedDate}${credSuffix})`,
          {
            size: isUsResume ? 8.5 : 8.8,
            lineHeight: isUsResume ? 3.6 : 4.1,
          },
        );
      }
    };

    if (isUsResume) {
      renderProjects();
      renderCertifications();
    } else {
      renderCertifications();
      renderProjects();
    }

    // Publications
    if (curriculum.publications.length > 0) {
      drawSectionHeader(sectionLabels.publications ?? 'Publications & Research');
      for (const pub of curriculum.publications) {
        ensureSpace(10);
        writeWrapped(pub.title.resolve(locale), {
          size: isUsResume ? 8.9 : 9.2,
          style: 'bold',
          color: palette.primary,
          lineHeight: isUsResume ? 3.8 : 4.2,
        });
        writeWrapped(
          `${pub.authors} · ${pub.kind.resolve(locale)} · ${pub.venue.resolve(locale)} (${pub.year})`,
          {
            size: 8.3,
            color: palette.muted,
            lineHeight: isUsResume ? 3.5 : 4,
          },
        );
        cursorY += isUsResume ? 1 : 1.5;
      }
    }

    // Languages & Test Scores
    if (curriculum.languages.length > 0 || curriculum.testScores.length > 0) {
      drawSectionHeader(sectionLabels.languages ?? 'Languages & Proficiency');
      if (curriculum.languages.length > 0) {
        const langLine = curriculum.languages
          .map((l) => `${l.name.resolve(locale)} (${l.level.resolve(locale)})`)
          .join('  ·  ');
        writeWrapped(langLine, {
          size: isUsResume ? 8.8 : 9,
          lineHeight: isUsResume ? 3.7 : 4.2,
        });
        cursorY += 1;
      }
      for (const score of curriculum.testScores) {
        writeWrapped(
          `${score.title.resolve(locale)} — ${score.score.resolve(locale)} · ${score.issuer.resolve(locale)} (${score.date})`,
          {
            size: 8.4,
            color: palette.muted,
            lineHeight: isUsResume ? 3.5 : 4,
          },
        );
      }
    }

    const areaSuffix =
      activeAreaNames.length > 0 ? slugify(activeAreaNames.join('-')) : 'complete';
    const docKind = isUsResume ? 'us-resume' : 'cv';
    const fileName = `${slugify(curriculum.profile.fullName)}-${docKind}-${areaSuffix}-${locale.toLowerCase()}.pdf`;
    doc.save(fileName);
  }
}
