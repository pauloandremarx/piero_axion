import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(
  fs
    .readFileSync('.env', 'utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .filter((line) => !line.startsWith('#'))
    .map((line) => {
      const separatorIndex = line.indexOf('=');
      return [line.slice(0, separatorIndex), line.slice(separatorIndex + 1)];
    }),
);

const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY);
const batchesDir = path.resolve('data', 'product-image-batches');
const adminEmail = process.env.ADMIN_EMAIL || 'admin@pieroaxiom.com';
const adminPassword = process.env.ADMIN_PASSWORD || '123456';

function readBatch(fileName) {
  return JSON.parse(fs.readFileSync(path.join(batchesDir, fileName), 'utf8'));
}

function chunkArray(items, size) {
  const chunks = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

async function updateBatch(batch) {
  await Promise.all(
    batch.map(async (item) => {
      const { error: updateError } = await supabase
        .from('products')
        .update({
          image_url: item.image_url,
          images: item.images,
        })
        .eq('id', item.id);

      if (updateError) {
        throw updateError;
      }
    }),
  );
}

const manifest = JSON.parse(
  fs.readFileSync(path.join(batchesDir, 'validated-product-images-manifest.json'), 'utf8'),
);

const urls = manifest.files.flatMap((fileName) => readBatch(fileName).map((item) => item.url));
const menUrls = urls.slice(0, 75);
const womenUrls = urls.slice(75, 150);

const { error: signInError } = await supabase.auth.signInWithPassword({
  email: adminEmail,
  password: adminPassword,
});

if (signInError) {
  throw signInError;
}

const { data: products, error } = await supabase
  .from('products')
  .select('id, category, image_url')
  .order('created_at', { ascending: true });

if (error) {
  throw error;
}

const menProducts = (products ?? []).filter((product) => product.category === 'Homem');
const womenProducts = (products ?? []).filter((product) => product.category === 'Mulher');

const updates = [
  ...menProducts.map((product, index) => ({
    id: product.id,
    image_url: menUrls[index % menUrls.length],
    images: [menUrls[index % menUrls.length]],
  })),
  ...womenProducts.map((product, index) => ({
    id: product.id,
    image_url: womenUrls[index % womenUrls.length],
    images: [womenUrls[index % womenUrls.length]],
  })),
];

for (const batch of chunkArray(updates, 25)) {
  await updateBatch(batch);
}

console.log(JSON.stringify({ updated: updates.length }, null, 2));
