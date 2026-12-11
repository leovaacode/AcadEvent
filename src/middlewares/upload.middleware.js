import multer from 'multer';

import { AppError } from '../errors/app.error.js';

export const MAX_FILE_SIZE = 3 * 1024 * 1024;

const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
    fields: 0,
    parts: 2,
  },

  fileFilter(_req, file, callback) {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return callback(new AppError('Formato de imagem não permitido', 415));
    }

    return callback(null, true);
  },
});

export const uploadSingleImage = upload.single('image');
