import type { FileReference, FileType } from '@promptious/shared';

export function detectFileType(filename: string): FileType {
  const ext = filename.split('.').pop()?.toLowerCase() || '';

  const codeExtensions = ['ts', 'tsx', 'js', 'jsx', 'py', 'java', 'c', 'cpp', 'h', 'hpp', 'go', 'rs', 'rb', 'php', 'swift', 'kt', 'scala', 'cs', 'fs', 'sql', 'sh', 'bash', 'zsh'];
  const markdownExtensions = ['md', 'markdown'];
  const jsonExtensions = ['json', 'jsonc'];
  const csvExtensions = ['csv'];
  const pdfExtensions = ['pdf'];
  const imageExtensions = ['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'];

  if (codeExtensions.includes(ext)) return 'code';
  if (markdownExtensions.includes(ext)) return 'markdown';
  if (jsonExtensions.includes(ext)) return 'json';
  if (csvExtensions.includes(ext)) return 'csv';
  if (pdfExtensions.includes(ext)) return 'pdf';
  if (imageExtensions.includes(ext)) return 'image';
  return 'text';
}

export function createFileReference(
  name: string,
  content: string,
  path?: string
): FileReference {
  const now = new Date().toISOString();
  return {
    id: generateId(),
    name,
    path,
    type: detectFileType(name),
    content,
    size: content.length,
    createdAt: now,
    updatedAt: now
  };
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}
