const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
const dayAndYear = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// "3 Dec", or "3 Dec 2025" if it wasn't this year
export function date(value) {
  const d = new Date(value);
  if (!value || Number.isNaN(d.getTime())) return '';
  return (d.getFullYear() === new Date().getFullYear() ? day : dayAndYear).format(d);
}

// The AI starts some lines with a capital and ends some with a full stop. These even them out.
export const capital = (text) => text && text[0].toUpperCase() + text.slice(1);
export const fullStop = (text) => (!text || /[.!?…:]["”’')\]]*$/.test(text) ? text : `${text}.`);

export const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
