import { AppError } from '../errors/app.error.js';

export function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Usuário não autenticado', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Você não possui permissão para esta operação', 403));
    }

    return next();
  };
}
