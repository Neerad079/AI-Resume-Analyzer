// What's wrong with an email address, or '' if it looks fine
export const emailWrong = (v) => (!v.trim() ? 'Add your email address.' : !/^\S+@\S+\.\S+$/.test(v.trim()) ? 'That email address isn’t complete.' : '');
