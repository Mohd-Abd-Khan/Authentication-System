export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  
  if (!result.success) {
    const errorList = result.error.issues || result.error.errors || [];
    return res.status(400).json({
      message: "Validation failed",
      errors: errorList.map((err) => ({
        field: err.path.join("."),
        message: err.message,
      })),
    });
  }
  
  // Assign validated and formatted fields (like trimmed username or lowercased email)
  req.body = result.data;
  next();
};
