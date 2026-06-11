const superAdminService = require('../services/superAdminService');
const catchAsync = require('../utils/catchAsync');

const superAdminController = {
  createAdmin: catchAsync(async (req, res) => {
    const admin = await superAdminService.createAdmin(req.body);
    res.status(201).json({ success: true, admin: admin.toSafeObject() });
  }),

  getAdmins: catchAsync(async (req, res) => {
    const admins = await superAdminService.getAdmins();
    res.json({ success: true, admins });
  }),

  deleteAdmin: catchAsync(async (req, res) => {
    const result = await superAdminService.deleteAdmin(req.params.id);
    res.json({ success: true, ...result });
  }),

  getAnalytics: catchAsync(async (req, res) => {
    const analytics = await superAdminService.getSystemAnalytics();
    res.json({ success: true, analytics });
  }),

  getAllUsers: catchAsync(async (req, res) => {
    const users = await superAdminService.getAllUsers(req.query);
    res.json({ success: true, users });
  }),
};

module.exports = superAdminController;
