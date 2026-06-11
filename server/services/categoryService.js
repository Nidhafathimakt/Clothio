const categoryRepository = require('../repositories/categoryRepository');
const AppError = require('../utils/AppError');

const categoryService = {
  create: (data) => categoryRepository.create(data),
  getAll: () => categoryRepository.findAll({ isActive: true }),
  getById: async (id) => {
    const category = await categoryRepository.findById(id);
    if (!category) throw new AppError('Category not found', 404);
    return category;
  },
  getBySlug: async (slug) => {
    const category = await categoryRepository.findBySlug(slug);
    if (!category) throw new AppError('Category not found', 404);
    return category;
  },
  update: async (id, data) => {
    const category = await categoryRepository.updateById(id, data);
    if (!category) throw new AppError('Category not found', 404);
    return category;
  },
  delete: async (id) => {
    const category = await categoryRepository.deleteById(id);
    if (!category) throw new AppError('Category not found', 404);
    return { message: 'Category deleted' };
  },
};

module.exports = categoryService;
