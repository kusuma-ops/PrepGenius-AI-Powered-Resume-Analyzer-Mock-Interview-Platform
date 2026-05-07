import { ZodError } from 'zod';

export function errorHandler(error, _req, res, _next) {
  console.error(error);
  if (error instanceof ZodError) {
    return res.status(400).json({
      message: 'Validation failed',
      issues: error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message
      }))
    });
  }

  const status = error.status || 500;
  res.status(status).json({
    message: error.message || 'Something went wrong'
  });
}
