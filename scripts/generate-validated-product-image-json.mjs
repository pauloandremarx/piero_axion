import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';

const OUTPUT_DIR = path.resolve('data', 'product-image-batches');
const APP_ID = 'latency';
const SEARCH_KEY = '6be0576ff61c053d5f9a3225e2a90f76';
const INDEX_NAME = 'flagship_fashion';
const TARGET_TOTAL = 150;
const TARGET_PER_GENDER = 75;
const PAGE_SIZE = 100;
const VALIDATION_CONCURRENCY = 8;

function ensureDirectory(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function isDirectImageUrl(url) {
  return /^https:\/\/.+\.(jpe?g|png|webp)(\?.*)?$/i.test(url);
}

function execCurlHead(url) {
  return new Promise((resolve) => {
    execFile(
      'curl.exe',
      ['--ssl-no-revoke', '-I', '-L', '-s', url],
      { encoding: 'utf8', windowsHide: true },
      (error, stdout) => {
        if (error) {
          resolve({ url, valid: false });
          return;
        }

        const statusOk = /HTTP\/[\d.]+\s+200\b/i.test(stdout);
        const typeOk = /content-type:\s*image\/(jpeg|jpg|png|webp)/i.test(stdout);
        resolve({ url, valid: statusOk && typeOk });
      },
    );
  });
}

async function validateUrls(urls) {
  const validUrls = [];

  for (let index = 0; index < urls.length; index += VALIDATION_CONCURRENCY) {
    const chunk = urls.slice(index, index + VALIDATION_CONCURRENCY);
    const results = await Promise.all(chunk.map((url) => execCurlHead(url)));

    for (const result of results) {
      if (result.valid) {
        validUrls.push(result.url);
      }
    }
  }

  return validUrls;
}

async function searchFashionIndex(gender, page) {
  const response = await fetch(`https://${APP_ID}-dsn.algolia.net/1/indexes/${INDEX_NAME}/query`, {
    method: 'POST',
    headers: {
      'X-Algolia-API-Key': SEARCH_KEY,
      'X-Algolia-Application-Id': APP_ID,
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 PieroAxiomImageCollector/1.0',
    },
    body: JSON.stringify({
      params: new URLSearchParams({
        hitsPerPage: String(PAGE_SIZE),
        page: String(page),
        filters: `gender:${gender}`,
        attributesToRetrieve: 'objectID,gender,primary_image,image_urls,name,slug',
      }).toString(),
    }),
  });

  if (!response.ok) {
    throw new Error(`Falha ao consultar Algolia para ${gender} página ${page}: ${response.status}`);
  }

  return response.json();
}

async function collectGenderUrls(gender) {
  const candidates = [];
  const seen = new Set();
  let page = 0;
  let totalPages = 1;

  while (page < totalPages && candidates.length < TARGET_PER_GENDER * 2) {
    const data = await searchFashionIndex(gender, page);
    totalPages = data.nbPages ?? 1;

    for (const hit of data.hits ?? []) {
      const candidate = hit.primary_image ?? hit.image_urls?.[0];

      if (!candidate || seen.has(candidate) || !isDirectImageUrl(candidate)) {
        continue;
      }

      seen.add(candidate);
      candidates.push(candidate);

      if (candidates.length >= TARGET_PER_GENDER * 2) {
        break;
      }
    }

    page += 1;
  }

  const validUrls = await validateUrls(candidates);
  const finalUrls = validUrls.slice(0, TARGET_PER_GENDER);

  if (finalUrls.length < TARGET_PER_GENDER) {
    throw new Error(`Não foi possível validar ${TARGET_PER_GENDER} imagens para ${gender}.`);
  }

  return finalUrls;
}

function writeBatch(fileName, urls) {
  fs.writeFileSync(
    path.join(OUTPUT_DIR, fileName),
    JSON.stringify(urls.map((url) => ({ url })), null, 2) + '\n',
  );
}

ensureDirectory(OUTPUT_DIR);

const menUrls = await collectGenderUrls('men');
const womenUrls = await collectGenderUrls('women');
const allUrls = [...menUrls, ...womenUrls];

if (allUrls.length !== TARGET_TOTAL) {
  throw new Error(`Total inválido: esperado ${TARGET_TOTAL}, recebido ${allUrls.length}.`);
}

if (new Set(allUrls).size !== allUrls.length) {
  throw new Error('A lista final contém URLs duplicadas.');
}

writeBatch('validated-product-images-01.json', allUrls.slice(0, 50));
writeBatch('validated-product-images-02.json', allUrls.slice(50, 100));
writeBatch('validated-product-images-03.json', allUrls.slice(100, 150));

fs.writeFileSync(
  path.join(OUTPUT_DIR, 'validated-product-images-manifest.json'),
  JSON.stringify(
    {
      total: allUrls.length,
      men: menUrls.length,
      women: womenUrls.length,
      source: `${APP_ID}/${INDEX_NAME}`,
      files: [
        'validated-product-images-01.json',
        'validated-product-images-02.json',
        'validated-product-images-03.json',
      ],
    },
    null,
    2,
  ) + '\n',
);

console.log(
  JSON.stringify(
    {
      total: allUrls.length,
      men: menUrls.length,
      women: womenUrls.length,
      outputDir: OUTPUT_DIR,
    },
    null,
    2,
  ),
);
