const crypto = require('crypto');
const User = require('../models/User');
const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/AppError');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/jwt');

const buildTokens = (user) => {
  const payload = { id: user._id, role: user.role };
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
};

const authService = {
  register: async ({ name, email, phone, password }) => {
    const existing = await userRepository.findByEmail(email);
    if (existing) throw new AppError('Email already registered', 400);

    const user = await userRepository.create({
      name,
      email,
      phone,
      password,
      role: 'user',
    });

    const tokens = buildTokens(user);
    await userRepository.updateById(user._id, { refreshToken: tokens.refreshToken });

    return { user: user.toSafeObject(), ...tokens };
  },

  login: async ({ email, password }) => {
    const normalizedEmail = email?.toLowerCase().trim();
    const user = await userRepository.findByEmail(normalizedEmail);
    if (!user || !(await user.comparePassword(password))) {
      throw new AppError('Invalid email or password', 401);
    }
    if (user.status === 'blocked') {
      throw new AppError('Your account has been blocked', 403);
    }

    const tokens = buildTokens(user);
    await userRepository.updateById(user._id, { refreshToken: tokens.refreshToken });

    return { user: user.toSafeObject(), ...tokens };
  },

  refresh: async (refreshToken) => {
    if (!refreshToken) throw new AppError('Refresh token required', 401);

    const decoded = verifyRefreshToken(refreshToken);
    const user = await userRepository.findByIdWithSecrets(decoded.id);

    if (!user || user.refreshToken !== refreshToken) {
      throw new AppError('Invalid refresh token', 401);
    }

    const tokens = buildTokens(user);
    await userRepository.updateById(user._id, { refreshToken: tokens.refreshToken });

    return { user: user.toSafeObject(), ...tokens };
  },

  logout: async (userId) => {
    await userRepository.updateById(userId, { refreshToken: null });
    return { message: 'Logged out successfully' };
  },

  getProfile: async (userId) => {
    const user = await userRepository.findById(userId);
    if (!user) throw new AppError('User not found', 404);
    return user.toSafeObject();
  },

  updateProfile: async (userId, data) => {
    const allowed = ['name', 'phone', 'profileImage', 'address'];
    const updates = {};
    allowed.forEach((key) => {
      if (data[key] !== undefined) updates[key] = data[key];
    });
    const user = await userRepository.updateById(userId, updates);
    return user.toSafeObject();
  },

  changePassword: async (userId, oldPassword, newPassword) => {
    const user = await userRepository.findByIdWithSecrets(userId);
    if (!user || !(await user.comparePassword(oldPassword))) {
      throw new AppError('Current password is incorrect', 400);
    }
    user.password = newPassword;
    await user.save();
    return { message: 'Password updated successfully' };
  },

  forgotPassword: async (email) => {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      return { message: 'If that email exists, a reset link has been sent' };
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashed = crypto.createHash('sha256').update(resetToken).digest('hex');

    await userRepository.updateById(user._id, {
      resetPasswordToken: hashed,
      resetPasswordExpires: Date.now() + 10 * 60 * 1000,
    });

    return {
      message: 'If that email exists, a reset link has been sent',
      resetToken: process.env.NODE_ENV === 'development' ? resetToken : undefined,
    };
  },

  resetPassword: async (token, newPassword) => {
    const hashed = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpires: { $gt: Date.now() },
    }).select('+password');

    if (!user) throw new AppError('Invalid or expired reset token', 400);

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return { message: 'Password reset successful' };
  },
};

module.exports = authService;
