import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export const hashPassword = (password) => bcrypt.hash(password, 10);
export const comparePassword = (password, hash) => bcrypt.compare(password, hash);
export const signToken = (userId) => {
  if (!process.env.JWT_SECRET?.trim()) {
    throw new Error('JWT_SECRET is missing in backend/.env');
  }

  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};
