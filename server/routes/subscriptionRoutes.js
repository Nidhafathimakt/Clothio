const express = require('express');
const ctrl = require('../controllers/subscriptionController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/plans', ctrl.getPlans);
router.get('/my', protect, ctrl.getMySubscription);
router.get('/history', protect, ctrl.getHistory);
router.post('/subscribe', protect, ctrl.subscribe);
router.post('/confirm-payment', protect, ctrl.confirmPayment);
router.post('/cancel', protect, ctrl.cancel);
router.post('/renew', protect, ctrl.renew);

module.exports = router;
