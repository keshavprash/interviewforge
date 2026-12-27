export const notFound = (req, res, next) => {
  const error = new Error(`Not found: ${req.originalUrl}`);
  res.status(404);
  next(error);
};

export const errorHandler = (error, _req, res, _next) => {
  let statusCode = Number(error.statusCode) || (res.statusCode === 200 ? 500 : res.statusCode);
  let message = error.message || "Server error";

  if (error.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${error.path || "identifier"}`;
  } else if (error.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(error.errors || {}).map((item) => item.message).join(", ") || "Validation failed";
  } else if (error.code === 11000) {
    statusCode = 409;
    message = "A record with that value already exists";
  } else if (["JsonWebTokenError", "TokenExpiredError"].includes(error.name)) {
    statusCode = 401;
    message = error.name === "TokenExpiredError" ? "Authentication token has expired" : "Authentication token is invalid";
  } else if (error.code === "LIMIT_FILE_SIZE") {
    statusCode = 413;
    message = "Uploaded file exceeds the 10 MB limit";
  } else if (error.name === "MulterError") {
    statusCode = 400;
    message = "Invalid file upload";
  }

  res.status(statusCode).json({
    message,
    stack: process.env.NODE_ENV === "production" ? undefined : error.stack
  });
};
