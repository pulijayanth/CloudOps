const jwt = require('jsonwebtoken');
const User = require('../models/User');
const HttpError = require('./HttpError');
const asyncHandler = require('./asyncHandler');

const protect = asyncHandler(async (request, _response, next) => {
  const authorization = request.get('authorization') || '';
  const [scheme, token] = authorization.split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new HttpError('Sign in is required.', 401);
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError('The access token is invalid or expired.', 401);
  }

  const user = await User.findById(payload.sub).select('name email role');
  if (!user) throw new HttpError('The account for this token no longer exists.', 401);
  request.user = user;
  next();
});

function requireRole(...roles) {
  return (request, _response, next) => {
    if (!request.user || !roles.includes(request.user.role)) {
      return next(new HttpError('You do not have permission to perform this action.', 403));
    }
    next();
  };
}

module.exports = { protect, requireRole };
