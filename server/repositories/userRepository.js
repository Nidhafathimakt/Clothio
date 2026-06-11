const User = require('../models/User');

const userRepository = {
  create: (data) => User.create(data),
  findByEmail: (email) => User.findOne({ email }).select('+password +refreshToken'),
  findById: (id) => User.findById(id),
  findByIdWithSecrets: (id) => User.findById(id).select('+password +refreshToken +resetPasswordToken +resetPasswordExpires'),
  findAll: (filter = {}, options = {}) => {
    const { page = 1, limit = 20, sort = '-createdAt' } = options;
    const skip = (page - 1) * limit;
    return User.find(filter).sort(sort).skip(skip).limit(limit);
  },
  count: (filter = {}) => User.countDocuments(filter),
  updateById: (id, data) => User.findByIdAndUpdate(id, data, { new: true, runValidators: true }),
  deleteById: (id) => User.findByIdAndDelete(id),
};

module.exports = userRepository;
