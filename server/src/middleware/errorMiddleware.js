function notFound(request, _response, next) {
  const HttpError = require('./HttpError');
  next(new HttpError(`Route not found: ${request.method} ${request.path}`, 404));
}

function errorHandler(error, _request, response, _next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Unexpected server error.';
  let details = error.details;

  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Request validation failed.';
    details = Object.values(error.errors).map((item) => item.message);
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'A supplied identifier is invalid.';
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'A record with that value already exists.';
  } else if (statusCode >= 500) {
    message = 'Unexpected server error.';
  }

  response.status(statusCode).json({ error: { message, ...(details ? { details } : {}) } });
}

module.exports = { notFound, errorHandler };
