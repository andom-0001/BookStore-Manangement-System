const errorHandler = (
  err,
  req,
  res,
  next
) => {
  console.error(err);

  let statusCode =
    res.statusCode !== 200
      ? res.statusCode
      : 500;

  let message =
    err.message ||
    "Internal server error";

  // MongoDB duplicate key
  if (err.code === 11000) {
    statusCode = 400;

    const field =
      Object.keys(err.keyPattern)[0];

    message =
      `${field} already exists`;
  }

  // Mongoose validation
  if (err.name === "ValidationError") {
    statusCode = 400;

    const messages = Object.values(
      err.errors
    ).map(
      (error) => error.message
    );

    message = messages.join(", ");
  }

  // Invalid MongoDB ObjectId
  if (err.name === "CastError") {
    statusCode = 400;

    message = "Invalid ID";
  }

  res.status(statusCode).json({
    success: false,
    message
  });
};

const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message:
      `Route not found: ${req.originalUrl}`
  });
};

module.exports = {
  errorHandler,
  notFound
};