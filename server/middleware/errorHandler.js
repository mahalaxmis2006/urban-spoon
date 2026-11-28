export const notFoundHandler = (req, res, next) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages[0] || 'Validation failed.', errors: messages });
  }

  if (err.code === 11000) {
    return res.status(409).json({ message: 'A record with that unique value already exists.' });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid record identifier.' });
  }

  if (process.env.NODE_ENV !== 'production') {
    console.error(err);
  }

  return res.status(statusCode).json({
    message: err.message || 'An unexpected server error occurred.',
  });
};
