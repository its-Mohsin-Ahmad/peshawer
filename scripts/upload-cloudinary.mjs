import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (!cloudName || !apiKey || !apiSecret) {
  console.error('Missing CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, or CLOUDINARY_API_SECRET');
  process.exit(1);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');

const walkMp4 = (dir) => {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMp4(full));
    } else if (entry.name.toLowerCase().endsWith('.mp4')) {
      results.push(full);
    }
  }
  return results;
};

const uploadVideo = async (filePath) => {
  const rel = path.relative(publicDir, filePath).replace(/\\/g, '/');
  const publicId = 'peshawars/' + rel.replace(/\.mp4$/i, '').replace(/\s+/g, '-');
  const timestamp = Math.floor(Date.now() / 1000);

  const paramsToSign = `overwrite=true&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

  const fileBuffer = fs.readFileSync(filePath);
  const blob = new Blob([fileBuffer], { type: 'video/mp4' });

  const form = new FormData();
  form.append('file', blob, path.basename(filePath));
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('public_id', publicId);
  form.append('overwrite', 'true');
  form.append('signature', signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/video/upload`, {
    method: 'POST',
    body: form,
  });

  const rawText = await res.text();
  let data;
  try {
    data = JSON.parse(rawText);
  } catch {
    throw new Error(`HTTP ${res.status} for ${rel}: ${rawText.slice(0, 200)}`);
  }
  if (!res.ok) {
    throw new Error(`Upload failed for ${rel}: ${data?.error?.message || res.statusText}`);
  }
  return { localPath: '/' + rel, secureUrl: data.secure_url, bytes: data.bytes };
};

const files = walkMp4(publicDir);
console.log(`Found ${files.length} MP4 file(s) to upload...`);

const uploaded = [];
for (const file of files) {
  console.log('Uploading:', path.relative(publicDir, file));
  const result = await uploadVideo(file);
  console.log(' ->', result.secureUrl);
  uploaded.push(result);
}

console.log('\nUPLOAD_SUMMARY_JSON=' + JSON.stringify(uploaded));
