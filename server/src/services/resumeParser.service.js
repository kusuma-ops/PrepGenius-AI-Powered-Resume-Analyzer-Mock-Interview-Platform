import mammoth from 'mammoth';
import pdf from 'pdf-parse/lib/pdf-parse.js';

export async function parseResume(file) {
  if (file.mimetype === 'application/pdf') {
    const parsed = await pdf(file.buffer);
    return parsed.text.trim();
  }

  if (file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    const parsed = await mammoth.extractRawText({ buffer: file.buffer });
    return parsed.value.trim();
  }

  const error = new Error('Only PDF and DOCX resumes are supported');
  error.status = 400;
  throw error;
}
