const express = require('express');
const ctrl = require('../controllers/laundryController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/pricing', ctrl.getPricing);

router.use(protect);

router.post('/schedule', ctrl.schedulePickup);
router.post('/confirm-payment', ctrl.confirmPayment);
router.get('/my', ctrl.getMyOrders);
router.put('/:id/cancel', ctrl.cancelOrder);

router.get('/all', authorize('admin', 'superAdmin'), ctrl.getAllOrders);
router.put('/:id/status', authorize('admin', 'superAdmin'), ctrl.updateStatus);

module.exports = router;
