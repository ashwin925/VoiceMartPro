export const notFoundHandler = (_req, res) => {
  res.status(404).json({ message: 'Route not found.' });
};

export const errorHandler = (error, _req, res, _next) => {
  const status = error.statusCode || 500;
  const message = error.message || 'Something went wrong.';

  if (process.env.NODE_ENV !== 'production') {
    console.error('[VoiceMartz][API Error]', {
      message,
      status,
      stack: error.stack
    });
  }

  res.status(status).json({
    message,
    ...(process.env.NODE_ENV !== 'production' ? { stack: error.stack } : {})
  });
};
