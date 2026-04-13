import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const DATASET_URL =
  'https://raw.githubusercontent.com/cj-mills/pexels-dataset/main/attributes_df.json';
const OUTPUT_FILES = ['products_images_1.json', 'products_images_2.json', 'products_images_3.json'];
const TARGET_PER_FILE = 50;
const TARGET_TOTAL = 150;
const TARGET_PER_BUCKET = 75;

const femaleItems = new Set([
  'dress',
  'dresses',
  'blouse',
  'blouses',
  'skirt',
  'skirts',
  'gown',
  'gowns',
  'cardigan',
  'cardigans',
  'top',
  'tops',
]);

const maleItems = new Set([
  'shirt',
  'shirts',
  't-shirt',
  'jacket',
  'jackets',
  'coat',
  'coats',
  'hoodie',
  'hoodies',
  'sweater',
  'sweaters',
  'jeans',
  'pants',
  'trousers',
  'blazer',
  'blazers',
  'polo',
]);

const strongContext = new Set([
  'clothes',
  'clothing',
  'apparel',
  'garment',
  'garments',
  'hanger',
  'hangers',
  'rack',
  'racks',
  'wardrobe',
  'closet',
  'display',
  'boutique',
  'shop',
  'store',
  'denim',
  'belt',
  'pocket',
  'collar',
  'fabric',
  'textile',
  'leather',
  'outerwear',
  'outfit',
  'zip-up',
  'button-up',
  'folded',
]);

const weakContext = new Set([
  'fashion',
  'style',
  'casual',
  'close-up',
  'cropped',
  'flatlay',
  'flat-lay',
  'isolated',
  'mannequin',
  'cotton',
  'linen',
  'knit',
  'knitted',
  'stitched',
]);

const sceneBad = new Set([
  'animal',
  'dog',
  'cat',
  'bird',
  'tree',
  'forest',
  'mountain',
  'ocean',
  'beach',
  'flower',
  'food',
  'coffee',
  'laptop',
  'computer',
  'phone',
  'camera',
  'car',
  'train',
  'building',
  'architecture',
  'forest',
  'ice',
  'toy',
  'wedding',
]);

const modelBad = new Set([
  'portrait',
  'selfie',
  'smiling',
  'pose',
  'posing',
  'photoshoot',
  'glamour',
  'sexy',
  'face',
  'makeup',
  'model',
  'models',
]);

const peopleWords = new Set([
  'man',
  'men',
  'woman',
  'women',
  'person',
  'people',
  'girl',
  'girls',
  'boy',
  'boys',
  'adult',
  'adults',
]);

function tokenize(value) {
  return (value.toLowerCase().match(/[a-z]+(?:-[a-z]+)?/g) ?? []);
}

function buildUrl(photoId) {
  return `https://images.pexels.com/photos/${photoId}/pexels-photo-${photoId}.jpeg`;
}

function validateWithCurl(url) {
  try {
    const output = execFileSync(
      'curl.exe',
      ['--ssl-no-revoke', '-I', '-L', '-s', url],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    );

    return /HTTP\/[\d.]+\s+200\b/i.test(output) && /content-type:\s*image\//i.test(output);
  } catch {
    return false;
  }
}

function scoreCandidate(tokens) {
  let score = 0;

  for (const token of tokens) {
    if (strongContext.has(token)) {
      score += 6;
    }

    if (weakContext.has(token)) {
      score += 2;
    }

    if (peopleWords.has(token)) {
      score -= 1;
    }
  }

  return score;
}

function classifyCandidate(tokens) {
  const femaleHits = [...femaleItems].filter((token) => tokens.has(token));
  const maleHits = [...maleItems].filter((token) => tokens.has(token));

  if (!femaleHits.length && !maleHits.length) {
    return null;
  }

  const hasStrongContext = [...strongContext].some((token) => tokens.has(token));
  const hasWeakContext = [...weakContext].some((token) => tokens.has(token));

  if (!hasStrongContext && !hasWeakContext) {
    return null;
  }

  if ([...sceneBad].some((token) => tokens.has(token))) {
    return null;
  }

  if ([...modelBad].some((token) => tokens.has(token))) {
    return null;
  }

  const bucket =
    femaleHits.length > maleHits.length
      ? 'female'
      : maleHits.length > femaleHits.length
        ? 'male'
        : femaleHits.length
          ? 'female'
          : 'male';

  return {
    bucket,
    score: scoreCandidate(tokens),
  };
}

function pickUrls(candidates, targetCount) {
  const picked = [];
  const seen = new Set();

  for (const candidate of candidates) {
    if (picked.length >= targetCount) {
      break;
    }

    if (seen.has(candidate.url)) {
      continue;
    }

    if (!validateWithCurl(candidate.url)) {
      continue;
    }

    seen.add(candidate.url);
    picked.push(candidate.url);
  }

  return picked;
}

function writeOutput(urls) {
  for (let index = 0; index < OUTPUT_FILES.length; index += 1) {
    const start = index * TARGET_PER_FILE;
    const items = urls.slice(start, start + TARGET_PER_FILE).map((url) => ({ url }));
    fs.writeFileSync(
      path.resolve(OUTPUT_FILES[index]),
      JSON.stringify(items, null, 2) + '\n',
    );
  }
}

const response = await fetch(DATASET_URL, { headers: { 'user-agent': 'Mozilla/5.0' } });
const dataset = await response.json();
const ids = Object.keys(dataset.title);

const candidates = {
  female: [],
  male: [],
};

for (const id of ids) {
  const title = dataset.title[id] ?? '';
  const tags = Array.isArray(dataset.tags[id]) ? dataset.tags[id] : [];
  const tokenSet = new Set(tokenize(`${title} ${tags.join(' ')}`));
  const classification = classifyCandidate(tokenSet);

  if (!classification) {
    continue;
  }

  candidates[classification.bucket].push({
    id,
    url: buildUrl(id),
    score: classification.score,
    title,
  });
}

candidates.female.sort((left, right) => right.score - left.score || Number(left.id) - Number(right.id));
candidates.male.sort((left, right) => right.score - left.score || Number(left.id) - Number(right.id));

const femaleUrls = pickUrls(candidates.female, TARGET_PER_BUCKET);
const maleUrls = pickUrls(candidates.male, TARGET_PER_BUCKET);
const allUrls = [...femaleUrls, ...maleUrls];

if (femaleUrls.length !== TARGET_PER_BUCKET || maleUrls.length !== TARGET_PER_BUCKET) {
  throw new Error(
    `Coleta insuficiente. female=${femaleUrls.length}, male=${maleUrls.length}`,
  );
}

if (allUrls.length !== TARGET_TOTAL || new Set(allUrls).size !== TARGET_TOTAL) {
  throw new Error('A lista final não atingiu 150 URLs únicas válidas.');
}

writeOutput(allUrls);

console.log(
  JSON.stringify(
    {
      total: allUrls.length,
      female: femaleUrls.length,
      male: maleUrls.length,
      files: OUTPUT_FILES,
    },
    null,
    2,
  ),
);
