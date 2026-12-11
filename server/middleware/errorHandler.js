const errorHandler = (err, req, res, next) => {
  // A field broke a rule in the model (missing title, bad severity, etc.)
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: "Validation failed", errors });
  }

  // The id in the URL is not a valid MongoDB id
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid incident id" });
  }

  // Broken JSON sent in the request body
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON in request body" });
  }

  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server" });
};

module.exports = errorHandler;