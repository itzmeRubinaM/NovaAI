import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Renders a DOM element into a paginated PDF and triggers a download.
 * Used for exporting the resume analysis report, interview session, etc.
 * @param {HTMLElement} element
 * @param {string} filename
 */
export async function exportElementToPdf(element, filename = 'novaai-report.pdf') {
  if (!element) throw new Error('No element provided to export.');

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('p', 'mm', 'a4');

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgWidth = pageWidth;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = 0;

  pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;

  while (heightLeft > 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }

  pdf.save(filename);
}

/**
 * Generates a clean, text-based PDF (no screenshot) from a plain-text body.
 * Better for things like cover letters where crisp, selectable text matters.
 * @param {string} text
 * @param {string} filename
 * @param {{ title?: string }} options
 */
export function exportTextToPdf(text, filename = 'novaai-document.pdf', options = {}) {
  const pdf = new jsPDF('p', 'pt', 'a4');
  const margin = 56;
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const maxWidth = pageWidth - margin * 2;
  let cursorY = margin;

  if (options.title) {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.text(options.title, margin, cursorY);
    cursorY += 26;
  }

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(11);

  const paragraphs = text.split('\n');
  paragraphs.forEach((paragraph) => {
    const lines = pdf.splitTextToSize(paragraph || ' ', maxWidth);
    lines.forEach((line) => {
      if (cursorY > pageHeight - margin) {
        pdf.addPage();
        cursorY = margin;
      }
      pdf.text(line, margin, cursorY);
      cursorY += 16;
    });
    cursorY += 6;
  });

  pdf.save(filename);
}

export default { exportElementToPdf, exportTextToPdf };
