const categoryService = require('../services/categoryService');
const uploadService = require('../services/uploadService');
const catchAsync = require('../utils/catchAsync');

const categoryController = {
  create: catchAsync(async (req, res) => {
    const data = { ...req.body };
    if (req.file) {
      data.image = await uploadService.uploadImage(req.file, 'clothio/categories');
    }
    const category = await categoryService.create(data);
    res.status(201).json({ success: true, category });
  }),

  getAll: catchAsync(async (req, res) => {
    const categories = await categoryService.getAll();
    res.json({ success: true, categories });
  }),

  getBySlug: catchAsync(async (req, res) => {
    const category = await categoryService.getBySlug(req.params.slug);
    res.json({ success: true, category });
  }),

  update: catchAsync(async (req, res) => {
    const data = { ...req.body };
    if (req.file) {
      data.image = await uploadService.uploadImage(req.file, 'clothio/categories');
    }
    const category = await categoryService.update(req.params.id, data);
    res.json({ success: true, category });
  }),

  delete: catchAsync(async (req, res) => {
    const result = await categoryService.delete(req.params.id);
    res.json({ success: true, ...result });
  }),
};

module.exports = categoryController;
