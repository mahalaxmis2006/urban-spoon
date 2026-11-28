import crypto from 'crypto';
import Reservation from '../models/Reservation.js';

// Avoid visually ambiguous characters (0/O, 1/I/L)
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

const randomSegment = (length = 6) => {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
};

export const generateUniqueReferenceId = async () => {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const candidate = `US-${year}-${randomSegment(6)}`;
    const existing = await Reservation.exists({ referenceId: candidate });
    if (!existing) {
      return candidate;
    }
  }
  throw new Error('Unable to generate a unique reservation reference ID.');
};
