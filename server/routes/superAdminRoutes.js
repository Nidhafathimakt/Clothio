const express = require('express');
const superAdminController = require('../controllers/superAdminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('superAdmin'));

router.get('/analytics', superAdminController.getAnalytics);
router.get('/users', superAdminController.getAllUsers);
router.get('/admins', superAdminController.getAdmins);
router.post('/admins', superAdminController.createAdmin);
router.delete('/admins/:id', superAdminController.deleteAdmin);

module.exports = router;
