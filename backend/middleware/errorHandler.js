/**
 * Global error handler registered last.
 * Maps Mongoose errors to structured JSON without exposing stack traces.
 */
function errorHandler(err, req, res, next) {
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: errors[0] || 'Validation failed',
      errors,
    });
  }

  if (err.code === 11000) {
    const fields = Object.keys(err.keyValue || {});
    const fieldName = fields.length > 0 ? fields[0] : 'field';
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${fieldName}. Resource already exists.`,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || 'identifier'} format.`,
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Malformed JSON in request body.',
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500
      ? 'Internal server error'
      : err.message || 'Request failed';

  return res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = errorHandler;
