const express = require('express');
const productController = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', productController.getAll);
router.get('/:id', productController.getById);

router.post('/', protect, authorize('admin', 'superAdmin'), upload.array('images', 5), productController.create);
router.put('/:id', protect, authorize('admin', 'superAdmin'), upload.array('images', 5), productController.update);
router.delete('/:id', protect, authorize('admin', 'superAdmin'), productController.delete);

module.exports = router;
