const express = require('express');
const reviewController = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/product/:productId', reviewController.getByProduct);
router.post('/', protect, reviewController.create);
router.delete('/:id', protect, reviewController.delete);

module.exports = router;
