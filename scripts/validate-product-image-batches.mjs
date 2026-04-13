import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';

const batchesDir = path.resolve('data', 'product-image-batches');
const manifestPath = path.join(batchesDir, 'validated-product-images-manifest.json');
const concurrency = 8;

function headWithCurl(url) {
  return new Promise((resolve) => {
    execFile(
      'curl.exe',
      ['--ssl-no-revoke', '-I', '-L', '-s', url],
      { encoding: 'utf8', windowsHide: true },
      (error, stdout) => {
        if (error) {
          resolve({ url, valid: false, reason: 'curl_failed' });
          return;
        }

        const statusOk = /HTTP\/[\d.]+\s+200\b/i.test(stdout);
        const typeOk = /content-type:\s*image\/(jpeg|jpg|png|webp)/i.test(stdout);

        resolve({
          url,
          valid: statusOk && typeOk,
          reason: statusOk && typeOk ? null : 'invalid_headers',
        });
      },
    );
  });
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const urls = manifest.files.flatMap((fileName) => {
  const items = JSON.parse(fs.readFileSync(path.join(batchesDir, fileName), 'utf8'));
  return items.map((item) => item.url);
});

const results = [];

for (let index = 0; index < urls.length; index += concurrency) {
  const chunk = urls.slice(index, index + concurrency);
  results.push(...(await Promise.all(chunk.map((url) => headWithCurl(url)))));
}

const invalid = results.filter((result) => !result.valid);

console.log(
  JSON.stringify(
    {
      total: urls.length,
      valid: results.length - invalid.length,
      invalid: invalid.length,
      invalidUrls: invalid,
    },
    null,
    2,
  ),
);
