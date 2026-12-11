import 'dotenv/config';
import jwt from 'jsonwebtoken';

function getSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET não configurado corretamente');
  }

  return secret;
}

export function generateToken(user) {
  return jwt.sign(
    {
      sub: user.id,
    },
    getSecret(),
    {
      algorithm: 'HS256',
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
      issuer: 'acadevent',
      audience: 'acadevent-api',
    },
  );
}

export function verifyToken(token) {
  return jwt.verify(token, getSecret(), {
    algorithms: ['HS256'],
    issuer: 'acadevent',
    audience: 'acadevent-api',
  });
}
