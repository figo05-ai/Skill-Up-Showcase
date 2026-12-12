import type { CertificateTemplate } from '@/types';
import type { CertificateContent } from '@/features/certificates/certificateContent';
import { slugifyFile } from './csv';

interface CertificatePngInput {
  content: CertificateContent;
  template: CertificateTemplate;
  language: 'ar' | 'en';
  serial: string;
}

function fontFamily(language: 'ar' | 'en'): string {
  return language === 'ar'
    ? "'Tajawal', 'Segoe UI', sans-serif"
    : "'Inter Variable', Arial, sans-serif";
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function generateCertificatePng({
  content,
  template,
  language,
  serial,
}: CertificatePngInput): Promise<void> {
  if (document.fonts?.ready) await document.fonts.ready;
  const width = 1680;
  const height = 1188;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not supported in this browser.');

  const font = fontFamily(language);
  const isRtl = language === 'ar';
  ctx.direction = isRtl ? 'rtl' : 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const palette = {
    classic: {
      background: '#fffdf7',
      ink: '#14281f',
      muted: '#6d7d72',
      accent: '#0a8f5c',
      accentSoft: '#edf7f1',
      border: '#d8c9a3',
    },
    modern: {
      background: '#ffffff',
      ink: '#10241d',
      muted: '#6a7a71',
      accent: '#076b48',
      accentSoft: '#eaf6ef',
      border: '#dfe9e3',
    },
    minimal: {
      background: '#fbfcfb',
      ink: '#23302a',
      muted: '#7d8a82',
      accent: '#274e3d',
      accentSoft: '#f0f4f1',
      border: '#d7e0da',
    },
  }[template];

  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, width, height);

  if (template === 'modern') {
    ctx.fillStyle = palette.accent;
    ctx.fillRect(0, 0, 52, height);
    ctx.fillStyle = '#e8b955';
    ctx.fillRect(52, 0, 12, height);
    ctx.globalAlpha = 0.06;
    ctx.beginPath();
    ctx.arc(width - 90, 90, 230, 0, Math.PI * 2);
    ctx.fillStyle = palette.accent;
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (template === 'classic') {
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(46, 46, width - 92, height - 92);
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1;
    ctx.strokeRect(64, 64, width - 128, height - 128);
    ctx.fillStyle = palette.accent;
    ctx.fillRect(46, 46, width - 92, 10);
    ctx.fillRect(46, height - 56, width - 92, 10);
  } else {
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(58, 58, width - 116, height - 116);
    ctx.fillStyle = palette.accent;
    ctx.fillRect(width / 2 - 50, 58, 100, 4);
  }

  const centerX = width / 2;

  // Brand mark
  const markY = 138;
  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.roundRect(centerX - 30, markY - 30, 60, 60, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(centerX - 10, markY + 12);
  ctx.quadraticCurveTo(centerX + 11, markY + 12, centerX + 11, markY - 11);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(centerX + 1, markY - 14);
  ctx.lineTo(centerX + 12, markY - 14);
  ctx.lineTo(centerX + 12, markY - 3);
  ctx.stroke();

  ctx.fillStyle = palette.ink;
  ctx.font = `800 30px ${font}`;
  ctx.fillText('SKILL-UP', centerX, 206);

  ctx.fillStyle = palette.accent;
  ctx.font = `700 20px ${font}`;
  ctx.fillText(content.organizationName, centerX, 252);

  ctx.fillStyle = palette.ink;
  ctx.font = `800 58px ${font}`;
  ctx.fillText(content.title, centerX, 342);

  ctx.fillStyle = palette.muted;
  ctx.font = `400 22px ${font}`;
  ctx.fillText(content.presentedTo, centerX, 410);

  ctx.fillStyle = palette.accent;
  ctx.font = `800 64px ${font}`;
  ctx.fillText(content.employeeName, centerX, 495);

  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(centerX - 260, 545);
  ctx.lineTo(centerX + 260, 545);
  ctx.stroke();

  ctx.fillStyle = palette.muted;
  ctx.font = `400 24px ${font}`;
  ctx.textAlign = 'center';
  const bodyLines = wrapText(ctx, content.body, 1160).slice(0, 3);
  bodyLines.forEach((line, index) => {
    ctx.fillText(line, centerX, 605 + index * 42);
  });

  // Signature & date
  const footerY = 930;
  ctx.strokeStyle = palette.border;
  ctx.beginPath();
  ctx.moveTo(280, footerY);
  ctx.lineTo(560, footerY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(width - 560, footerY);
  ctx.lineTo(width - 280, footerY);
  ctx.stroke();

  ctx.fillStyle = palette.ink;
  ctx.font = `700 23px ${font}`;
  ctx.fillText(content.managerName, 420, footerY + 44);
  ctx.fillText(content.issuedOn, width - 420, footerY + 44);

  ctx.fillStyle = palette.muted;
  ctx.font = `400 17px ${font}`;
  ctx.fillText(content.signatureLabel, 420, footerY + 78);
  ctx.fillText(content.issueDateLabel, width - 420, footerY + 78);

  // Certificate number
  ctx.textAlign = isRtl ? 'right' : 'left';
  ctx.direction = isRtl ? 'rtl' : 'ltr';
  ctx.fillStyle = palette.muted;
  ctx.font = `400 15px ${font}`;
  ctx.fillText(`${content.certificateNumber}: ${serial}`, isRtl ? width - 86 : 86, height - 94);

  // Demo watermark
  ctx.textAlign = isRtl ? 'left' : 'right';
  ctx.fillStyle = palette.muted;
  ctx.font = `600 13px ${font}`;
  ctx.globalAlpha = 0.55;
  ctx.fillText(content.watermark, isRtl ? 86 : width - 86, height - 94);
  ctx.globalAlpha = 1;

  // Seal
  const sealX = width - 150;
  const sealY = 160;
  ctx.fillStyle = palette.accentSoft;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 55, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = palette.accent;
  ctx.font = `800 16px ${font}`;
  ctx.textAlign = 'center';
  ctx.fillText(isRtl ? 'شهادة' : 'CERTIFIED', sealX, sealY);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not render the certificate image.');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${slugifyFile(`skillup-certificate-${content.employeeName}-${serial}`)}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
