import multer from 'multer';

import { Prisma } from '@prisma/client';

import { AppError } from '../errors/app.error.js';

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof AppError) {
    const response = {
      error: error.message,
    };

    if (error.details !== null) {
      response.details = error.details;
    }

    return res.status(error.statusCode).json(response);
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'JSON inválido',
    });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      return res.status(409).json({
        error: 'Já existe um registro com essas informações',
      });
    }

    if (error.code === 'P2025') {
      return res.status(404).json({
        error: 'Registro não encontrado',
      });
    }

    if (error.code === 'P2003') {
      return res.status(409).json({
        error: 'A operação viola um relacionamento existente',
      });
    }

    if (error.code === 'P2034') {
      return res.status(409).json({
        error: 'Conflito de operações simultâneas. Tente novamente.',
      });
    }
  }

  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        error: 'A imagem deve possuir no máximo 3 MB',
      });
    }

    return res.status(400).json({
      error: 'Envio de arquivo inválido',
    });
  }

  if (error.type === 'entity.too.large') {
    return res.status(413).json({
      error: 'O tamanho da requisição excede o limite permitido',
    });
  }

  console.error(error);

  return res.status(500).json({
    error: 'Erro interno do servidor',
  });
}
