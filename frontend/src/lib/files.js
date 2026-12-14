// What the server can read. Old .doc files look supported but aren't: its Word reader only opens .docx.
export const ACCEPT = '.pdf,.docx,.txt,.md';
export const ACCEPT_WORDS = 'PDF, DOCX or TXT, up to 5 MB';
const MAX = 5 * 1024 * 1024;

export function whyNot(file) {
  const ending = file.name.split('.').pop().toLowerCase();
  if (ending === 'doc') return 'Old .doc files can’t be read. Save it as a PDF or DOCX, then upload that.';
  if (!ACCEPT.includes(`.${ending}`)) return `That’s a .${ending} file. Upload a PDF, DOCX or TXT instead.`;
  if (file.size > MAX) return 'That file is over 5 MB. Save a smaller copy, or paste the text instead.';
  return '';
}

export const nameWithoutEnding = (name) => name.replace(/\.[^/.]+$/, '');
