import { copyFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
const require = createRequire(import.meta.url);
const target = new URL('../public/ocr/', import.meta.url);
await mkdir(new URL('core/', target), { recursive: true });
await copyFile(join(dirname(require.resolve('tesseract.js/package.json')), 'dist/worker.min.js'), new URL('worker.min.js', target));
const core = dirname(require.resolve('tesseract.js-core'));
for (const name of ['tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js']) {
  await copyFile(join(core, name), new URL(`core/${name}`, target));
}
const lang = dirname(require.resolve('@tesseract.js-data/eng/package.json'));
await copyFile(join(lang, '4.0.0_best_int/eng.traineddata.gz'), new URL('eng.traineddata.gz', target));
console.log('Local OCR assets ready.');
