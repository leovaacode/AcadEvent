import { mkdir, copyFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);

const swaggerDist = require('swagger-ui-dist');

const sourceDirectory = swaggerDist.getAbsoluteFSPath();
const targetDirectory = resolve('public/docs');

const files = [
  'swagger-ui.css',
  'swagger-ui-bundle.js',
  'swagger-ui-standalone-preset.js',
  'favicon-16x16.png',
  'favicon-32x32.png',
];

await mkdir(targetDirectory, {
  recursive: true,
});

for (const file of files) {
  await copyFile(resolve(sourceDirectory, file), resolve(targetDirectory, file));
}

console.log('Arquivos estáticos do Swagger preparados.');
