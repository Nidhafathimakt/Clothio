const express = require('express');
const ctrl = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/my', ctrl.getMyPayments);
router.post('/create', ctrl.createPayment);
router.post('/verify', ctrl.verifyPayment);
router.get('/all', authorize('admin', 'superAdmin'), ctrl.getAllPayments);
router.post('/:id/refund', authorize('admin', 'superAdmin'), ctrl.refund);

module.exports = router;
