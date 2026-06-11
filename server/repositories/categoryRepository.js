const Category = require('../models/Category');

const categoryRepository = {
  create: (data) => Category.create(data),
  findById: (id) => Category.findById(id),
  findBySlug: (slug) => Category.findOne({ slug }),
  findAll: (filter = {}) => Category.find(filter).sort('name'),
  updateById: (id, data) => Category.findByIdAndUpdate(id, data, { new: true, runValidators: true }),
  deleteById: (id) => Category.findByIdAndDelete(id),
};

module.exports = categoryRepository;
