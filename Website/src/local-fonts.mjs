
import {readFile} from 'node:fs/promises';
import path from 'node:path';

const faces = [
  ['SATOSHI_REGULAR_WOFF2', 'Satoshi-Regular.woff2'],
  ['SATOSHI_MEDIUM_WOFF2', 'Satoshi-Medium.woff2'],
  ['SATOSHI_BOLD_WOFF2', 'Satoshi-Bold.woff2'],
  ['SATOSHI_ITALIC_WOFF2', 'Satoshi-Italic.woff2']
];

export async function getWebfonts(kit) {
  const supplied = faces.some(([variable]) => process.env[variable]);
  const files = await Promise.all(faces.map(async ([variable, filename]) => {
    if (supplied) {
      const encoded = process.env[variable];
      if (!encoded) throw new Error('Missing GitHub Actions font input: ' + variable);
      return [filename, Buffer.from(encoded, 'base64')];
    }
    try {
      return [filename, await readFile(path.join(kit, filename))];
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      return [filename, null];
    }
  }));
  if (files.every(([, bytes]) => !bytes) && process.env.PORTFOLIO_REQUIRE_FONTS !== '1') return [];
  for (const [filename, bytes] of files) {
    if (!bytes || bytes.length < 48 || bytes.toString('ascii', 0, 4) !== 'wOF2' ||
        bytes.readUInt32BE(8) !== bytes.length) {
      throw new Error('Provide the original Fontshare WOFF2 for ' + filename + '. See Documentation/DEPLOYMENT.md.');
    }
  }
  return files;
}
