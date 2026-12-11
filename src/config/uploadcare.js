import 'dotenv/config';
import { createHmac } from 'node:crypto';

import { AppError } from '../errors/app.error.js';

export async function uploadImage(buffer, mimeType, filename) {
  const publicKey = process.env.UPLOADCARE_PUBLIC_KEY;
  const secretKey = process.env.UPLOADCARE_SECRET_KEY;
  const cdnBase = process.env.UPLOADCARE_CDN_BASE;

  if (!publicKey || !secretKey || !cdnBase) {
    throw new AppError('Serviço de armazenamento não configurado', 500);
  }

  const expire = Math.floor(Date.now() / 1000) + 300;

  const signature = createHmac('sha256', secretKey).update(String(expire)).digest('hex');

  const formData = new FormData();

  formData.append('UPLOADCARE_PUB_KEY', publicKey);
  formData.append('UPLOADCARE_STORE', '1');
  formData.append('expire', String(expire));
  formData.append('signature', signature);

  formData.append('file', new Blob([buffer], { type: mimeType }), filename);

  try {
    const response = await fetch('https://upload.uploadcare.com/base/', {
      method: 'POST',
      body: formData,
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      throw new Error('Falha no serviço de armazenamento');
    }

    const data = await response.json();

    if (
      typeof data.file !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(data.file)
    ) {
      throw new Error('Resposta inválida do Uploadcare');
    }

    return {
      uuid: data.file,
      url: `${cdnBase.replace(/\/+$/, '')}/${data.file}/`,
    };
  } catch {
    throw new AppError('Não foi possível armazenar a imagem', 502);
  }
}
