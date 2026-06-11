const productRepository = require('../repositories/productRepository');
const AppError = require('../utils/AppError');

const productService = {
  create: async (data) => productRepository.create(data),

  getById: async (id) => {
    const product = await productRepository.findById(id);
    if (!product) throw new AppError('Product not found', 404);
    return product;
  },

  getAll: async (query = {}) => {
    const {
      page = 1,
      limit = 12,
      sort = '-createdAt',
      category,
      brand,
      minPrice,
      maxPrice,
      size,
      color,
      search,
      featured,
    } = query;

    const filter = { isActive: true };

    if (category) filter.category = category;
    if (brand) filter.brand = { $regex: brand, $options: 'i' };
    if (featured === 'true') filter.isFeatured = true;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (size) filter.sizes = size;
    if (color) filter.colors = color;

    let products;
    let total;

    if (search) {
      products = await productRepository.search(search, { page: Number(page), limit: Number(limit), sort });
      total = await productRepository.count({
        isActive: true,
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
        ],
      });
    } else {
      products = await productRepository.findAll(filter, { page: Number(page), limit: Number(limit), sort });
      total = await productRepository.count(filter);
    }

    return {
      products,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    };
  },

  update: async (id, data) => {
    const product = await productRepository.updateById(id, data);
    if (!product) throw new AppError('Product not found', 404);
    return product;
  },

  delete: async (id) => {
    const product = await productRepository.deleteById(id);
    if (!product) throw new AppError('Product not found', 404);
    return { message: 'Product deleted' };
  },
};

module.exports = productService;
