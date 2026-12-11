import { AppError } from '../errors/app.error.js';
import { verifyToken } from '../utils/token.js';
import { findUserById } from '../repositories/user.repository.js';

export async function authenticate(req, _res, next) {
  const authorization = req.headers.authorization;

  if (!authorization) {
    return next(new AppError('Token de autenticação não informado', 401));
  }

  const [scheme, token, extra] = authorization.split(' ');

  if (scheme !== 'Bearer' || !token || extra) {
    return next(new AppError('Formato de autenticação inválido', 401));
  }

  let payload;

  try {
    payload = verifyToken(token);
  } catch {
    return next(new AppError('Token inválido ou expirado', 401));
  }

  if (typeof payload !== 'object' || typeof payload.sub !== 'string') {
    return next(new AppError('Token inválido', 401));
  }

  try {
    const user = await findUserById(payload.sub);

    if (!user) {
      return next(new AppError('Usuário não encontrado', 401));
    }

    req.user = user;

    return next();
  } catch (error) {
    return next(error);
  }
}
