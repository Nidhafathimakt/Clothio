const express = require('express');
const categoryController = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', categoryController.getAll);
router.get('/slug/:slug', categoryController.getBySlug);

router.post('/', protect, authorize('admin', 'superAdmin'), upload.single('image'), categoryController.create);
router.put('/:id', protect, authorize('admin', 'superAdmin'), upload.single('image'), categoryController.update);
router.delete('/:id', protect, authorize('admin', 'superAdmin'), categoryController.delete);

module.exports = router;
