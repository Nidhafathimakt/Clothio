const express = require('express');
const orderController = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/all', authorize('admin', 'superAdmin'), orderController.getAllOrders);
router.post('/', orderController.placeOrder);
router.get('/my', orderController.getMyOrders);
router.get('/:id', orderController.getOrderById);
router.put('/:id/cancel', orderController.cancelOrder);
router.put('/:id/status', authorize('admin', 'superAdmin'), orderController.updateStatus);

module.exports = router;
