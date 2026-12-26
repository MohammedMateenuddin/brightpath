export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const fieldErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] || 'form';
        if (!fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      }
      return res.status(400).json({
        message: 'Please check the highlighted fields and try again.',
        fieldErrors,
      });
    }
    req.validatedBody = result.data;
    return next();
  };
}
