const productService = require('../services/productService');
const uploadService = require('../services/uploadService');
const catchAsync = require('../utils/catchAsync');

const productController = {
  create: catchAsync(async (req, res) => {
    const data = { ...req.body };
    if (typeof data.sizes === 'string') data.sizes = JSON.parse(data.sizes);
    if (typeof data.colors === 'string') data.colors = JSON.parse(data.colors);
    if (typeof data.images === 'string') data.images = JSON.parse(data.images);
    if (req.files?.length) {
      data.images = await uploadService.uploadMultiple(req.files, 'clothio/products');
    }
    if (!data.images?.length) {
      data.images = data.images || ['https://via.placeholder.com/600x800?text=Clothio'];
    }
    const product = await productService.create(data);
    res.status(201).json({ success: true, product });
  }),

  getAll: catchAsync(async (req, res) => {
    const result = await productService.getAll(req.query);
    res.json({ success: true, ...result });
  }),

  getById: catchAsync(async (req, res) => {
    const product = await productService.getById(req.params.id);
    res.json({ success: true, product });
  }),

  update: catchAsync(async (req, res) => {
    const data = { ...req.body };
    if (req.files?.length) {
      data.images = await uploadService.uploadMultiple(req.files, 'clothio/products');
    }
    const product = await productService.update(req.params.id, data);
    res.json({ success: true, product });
  }),

  delete: catchAsync(async (req, res) => {
    const result = await productService.delete(req.params.id);
    res.json({ success: true, ...result });
  }),
};

module.exports = productController;
