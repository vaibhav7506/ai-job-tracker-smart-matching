import { PDFParse } from 'pdf-parse';
import mammoth from 'mammoth';

const ALLOWED_TYPES = [
  'application/pdf',
  'application/msword', // .doc
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
  'text/plain',
];

export function isAllowedFile(mimetype: string, filename: string): boolean {
  const ext = (filename || '').toLowerCase().split('.').pop();
  return (
    ALLOWED_TYPES.includes(mimetype) ||
    ['pdf', 'doc', 'docx', 'txt'].includes(ext || '')
  );
}

export async function extractResumeText(
  buffer: Buffer,
  mimetype: string,
  filename: string
): Promise<string> {
  const ext = (filename || '').toLowerCase().split('.').pop();

  if (mimetype === 'application/pdf' || ext === 'pdf') {
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      return (result?.text || '').trim();
    } finally {
      await parser.destroy();
    }
  }

  if (
    mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mimetype === 'application/msword' ||
    ext === 'docx' ||
    ext === 'doc'
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return (result?.value || '').trim();
  }

  if (mimetype === 'text/plain' || ext === 'txt') {
    return buffer.toString('utf8').trim();
  }

  throw new Error('Unsupported file type. Use PDF, DOC, DOCX, or TXT.');
}
