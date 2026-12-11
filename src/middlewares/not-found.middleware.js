import { AppError } from '../errors/app.error.js';

export function notFoundHandler(_req, _res, next) {
  return next(new AppError('Rota não encontrada', 404));
}
