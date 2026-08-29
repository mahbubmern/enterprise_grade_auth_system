const errorMiddleware = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  if (statusCode >= 500) {
    console.error(err);
  }

  return res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? "Internal server error" : err.message,
    code: err.code || (statusCode === 500 ? "INTERNAL_ERROR" : "REQUEST_ERROR"),
  });
};

export default errorMiddleware;
