const jwt = require('jsonwebtoken');
const User = require('../models/User');
const HttpError = require('../middleware/HttpError');

function makeToken(user) {
  if (!process.env.JWT_SECRET) throw new HttpError('JWT_SECRET is not configured.', 500);
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '12h' });
}

async function registerDeveloper({ name, email, password }) {
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 80) {
    throw new HttpError('Name is required and must be at most 80 characters.', 400);
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw new HttpError('A valid email address is required.', 400);
  }
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new HttpError('Password must be at least 8 characters and no more than 72 UTF-8 bytes.', 400);
  }

  const user = await User.create({ name: name.trim(), email: email.trim().toLowerCase(), passwordHash: password, role: 'developer' });
  return { user, token: makeToken(user) };
}

async function login({ email, password }) {
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new HttpError('Email and password are required.', 400);
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  if (!user || !(await user.checkPassword(password))) {
    throw new HttpError('Email or password is incorrect.', 401);
  }
  return { user, token: makeToken(user) };
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

module.exports = { registerDeveloper, login, makeToken, publicUser };
