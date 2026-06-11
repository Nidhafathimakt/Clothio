const authService = require('../services/authService');
const catchAsync = require('../utils/catchAsync');

const setRefreshCookie = (res, token) => {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const authController = {
  register: catchAsync(async (req, res) => {
    const result = await authService.register(req.body);
    setRefreshCookie(res, result.refreshToken);
    res.status(201).json({
      success: true,
      message: 'Registration successful',
      user: result.user,
      accessToken: result.accessToken,
    });
  }),

  login: catchAsync(async (req, res) => {
    const result = await authService.login(req.body);
    setRefreshCookie(res, result.refreshToken);
    res.json({
      success: true,
      message: 'Login successful',
      user: result.user,
      accessToken: result.accessToken,
    });
  }),

  refresh: catchAsync(async (req, res) => {
    const token = req.cookies.refreshToken;
    const result = await authService.refresh(token);
    setRefreshCookie(res, result.refreshToken);
    res.json({
      success: true,
      user: result.user,
      accessToken: result.accessToken,
    });
  }),

  logout: catchAsync(async (req, res) => {
    await authService.logout(req.user._id);
    res.clearCookie('refreshToken');
    res.json({ success: true, message: 'Logged out successfully' });
  }),

  getProfile: catchAsync(async (req, res) => {
    const profile = await authService.getProfile(req.user._id);
    res.json({ success: true, profile });
  }),

  updateProfile: catchAsync(async (req, res) => {
    const profile = await authService.updateProfile(req.user._id, req.body);
    res.json({ success: true, profile });
  }),

  changePassword: catchAsync(async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    const result = await authService.changePassword(req.user._id, oldPassword, newPassword);
    res.json({ success: true, ...result });
  }),

  forgotPassword: catchAsync(async (req, res) => {
    const result = await authService.forgotPassword(req.body.email);
    res.json({ success: true, ...result });
  }),

  resetPassword: catchAsync(async (req, res) => {
    const { token, newPassword } = req.body;
    const result = await authService.resetPassword(token, newPassword);
    res.json({ success: true, ...result });
  }),
};

module.exports = authController;
