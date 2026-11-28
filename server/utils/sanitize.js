import validator from 'validator';

export const sanitizeText = (value, maxLength = 500) => {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLength);
};

export const normalizeEmail = (email) => {
  if (typeof email !== 'string') return '';
  const cleaned = email.trim().toLowerCase();
  return validator.isEmail(cleaned) ? cleaned : '';
};

export const normalizePhone = (phone) => {
  if (typeof phone !== 'string') return '';
  return phone.replace(/[^\d+\-() ]/g, '').trim().slice(0, 28);
};

export const phoneDigits = (phone) => {
  if (typeof phone !== 'string') return '';
  return phone.replace(/\D/g, '');
};

export const maskEmail = (email) => {
  if (!email || !email.includes('@')) return '***';
  const [local, domain] = email.split('@');
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${'*'.repeat(Math.max(3, local.length - visible.length))}@${domain}`;
};

export const maskPhone = (phone) => {
  if (!phone) return '***';
  const digits = phoneDigits(phone);
  if (digits.length < 4) return '****';
  return `***-***-${digits.slice(-4)}`;
};

export const isValidDateString = (dateStr) => {
  if (typeof dateStr !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(dateStr);
};
