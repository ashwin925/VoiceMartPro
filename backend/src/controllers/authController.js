import { User } from '../models/User.js';
import { AppError } from '../utils/appError.js';
import { comparePassword, hashPassword, signToken } from '../utils/auth.js';

const buildUserPayload = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  preferredMode: user.preferredMode,
  cart: user.cart,
  getNow: user.getNow,
  searchKeywords: user.searchKeywords,
  recommendations: user.recommendations,
  wishlistRequests: user.wishlistRequests
});

const validateEmail = (email) => /\S+@\S+\.\S+/.test(email);

export const lookupUser = async (req, res, next) => {
  try {
    const { username } = req.body;
    console.info('[VoiceMartz][Auth] lookup request', { username });

    if (!username?.trim()) {
      throw new AppError('Username is required.');
    }

    const normalizedUsername = username.trim();
    const user = await User.findOne({ username: normalizedUsername }).select('_id');

    res.json({
      exists: Boolean(user)
    });
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password, mode } = req.body;
    console.info('[VoiceMartz][Auth] login attempt', {
      email,
      mode,
      hasPassword: Boolean(password)
    });

    if (!email?.trim() || !validateEmail(email.trim())) {
      throw new AppError('A valid email is required.');
    }

    if (!password || /\s/.test(password)) {
      throw new AppError('Password is required and cannot contain spaces.');
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      throw new AppError('Account not found for that email. Please sign up first.', 404);
    }

    const matches = await comparePassword(password, user.passwordHash);

    if (!matches) {
      throw new AppError('Incorrect password.', 401);
    }

    user.preferredMode = mode === 'mode2' ? 'mode2' : 'mode1';
    await user.save();

    const token = signToken(user._id.toString());

    res.json({
      token,
      status: 'logged_in',
      user: buildUserPayload(user)
    });
  } catch (error) {
    next(error);
  }
};

export const registerUser = async (req, res, next) => {
  try {
    const { username, email, password, mode } = req.body;
    console.info('[VoiceMartz][Auth] register attempt', {
      username,
      email,
      mode,
      hasPassword: Boolean(password)
    });

    if (!username?.trim()) {
      throw new AppError('Username is required.');
    }

    if (!email?.trim() || !validateEmail(email.trim())) {
      throw new AppError('A valid email is required for first-time signup.');
    }

    if (!password || /\s/.test(password)) {
      throw new AppError('Password is required and cannot contain spaces.');
    }

    const normalizedUsername = username.trim();
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({ username: normalizedUsername });

    if (existingUser) {
      throw new AppError('Username already exists. Please sign in instead.', 409);
    }

    const existingEmail = await User.findOne({ email: normalizedEmail });

    if (existingEmail) {
      throw new AppError('Email already exists. Please use another email or sign in.', 409);
    }

    const user = await User.create({
      username: normalizedUsername,
      email: normalizedEmail,
      passwordHash: await hashPassword(password),
      preferredMode: mode === 'mode2' ? 'mode2' : 'mode1'
    });

    const token = signToken(user._id.toString());

    res.status(201).json({
      token,
      status: 'created',
      user: buildUserPayload(user)
    });
  } catch (error) {
    next(error);
  }
};

export const getSession = async (req, res, next) => {
  try {
    const user = req.user;

    res.json({
      user: buildUserPayload(user)
    });
  } catch (error) {
    next(error);
  }
};
