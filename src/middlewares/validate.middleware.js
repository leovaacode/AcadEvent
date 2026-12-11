import { AppError } from '../errors/app.error.js';

export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));

      return next(new AppError('Dados inválidos', 400, details));
    }

    req.validated = {
      ...req.validated,
      [source]: result.data,
    };

    return next();
  };
}
