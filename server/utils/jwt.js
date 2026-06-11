const jwt = require('jsonwebtoken');
const {
  jwtAccessSecret,
  jwtRefreshSecret,
  jwtAccessExpires,
  jwtRefreshExpires,
} = require('../config/env');

const signAccessToken = (payload) =>
  jwt.sign(payload, jwtAccessSecret, { expiresIn: jwtAccessExpires });

const signRefreshToken = (payload) =>
  jwt.sign(payload, jwtRefreshSecret, { expiresIn: jwtRefreshExpires });

const verifyAccessToken = (token) => jwt.verify(token, jwtAccessSecret);

const verifyRefreshToken = (token) => jwt.verify(token, jwtRefreshSecret);

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
