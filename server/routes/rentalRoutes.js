const express = require('express');
const ctrl = require('../controllers/rentalController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/products', ctrl.getProducts);
router.get('/products/:id', ctrl.getProductById);

router.use(protect);

router.post('/book', ctrl.bookRental);
router.post('/confirm-payment', ctrl.confirmPayment);
router.get('/my', ctrl.getMyRentals);
router.put('/:id/cancel', ctrl.cancelRental);

router.post('/products', authorize('admin', 'superAdmin'), ctrl.createProduct);
router.put('/products/:id', authorize('admin', 'superAdmin'), ctrl.updateProduct);
router.delete('/products/:id', authorize('admin', 'superAdmin'), ctrl.deleteProduct);
router.get('/all', authorize('admin', 'superAdmin'), ctrl.getAllRentals);
router.put('/:id/status', authorize('admin', 'superAdmin'), ctrl.updateStatus);

module.exports = router;
