const adminService = require('../services/adminService');
const catchAsync = require('../utils/catchAsync');

const adminController = {
  getDashboard: catchAsync(async (req, res) => {
    const stats = await adminService.getDashboardStats();
    res.json({ success: true, stats });
  }),

  getUsers: catchAsync(async (req, res) => {
    const users = await adminService.getUsers(req.query);
    res.json({ success: true, users });
  }),

  updateUserStatus: catchAsync(async (req, res) => {
    const user = await adminService.updateUserStatus(req.params.id, req.body.status);
    res.json({ success: true, user });
  }),
};

module.exports = adminController;
