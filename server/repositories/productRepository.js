const Product = require('../models/Product');

const productRepository = {
  create: (data) => Product.create(data),
  findById: (id) => Product.findById(id).populate('category', 'name slug'),
  findAll: (filter = {}, options = {}) => {
    const { page = 1, limit = 12, sort = '-createdAt' } = options;
    const skip = (page - 1) * limit;
    return Product.find(filter)
      .populate('category', 'name slug _id')
      .sort(sort)
      .skip(skip)
      .limit(limit);
  },
  count: (filter = {}) => Product.countDocuments(filter),
  updateById: (id, data) =>
    Product.findByIdAndUpdate(id, data, { new: true, runValidators: true }).populate('category', 'name slug'),
  deleteById: (id) => Product.findByIdAndDelete(id),
  search: (query, options = {}) => {
    const filter = {
      isActive: true,
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
        { brand: { $regex: query, $options: 'i' } },
        { tags: { $regex: query, $options: 'i' } },
      ],
    };
    return productRepository.findAll(filter, options);
  },
};

module.exports = productRepository;
