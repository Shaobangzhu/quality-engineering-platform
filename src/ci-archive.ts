import { createRequire } from 'node:module';
import type AdmZip from 'adm-zip';
import { requireCI } from './ci-provenance.js';

export const archiveLimit = 8 * 1024 * 1024;
export function archive(bytes: Buffer) {
  requireCI(bytes.length <= archiveLimit, 'ZIP size');
  const Reader: typeof AdmZip = createRequire(import.meta.url)('adm-zip');
  // The reader indexes parent folders while decoding the central directory.
  // Bound names before it constructs that index, including for rejected inputs.
  const zip = new Reader(bytes, { decoder: {
    encode: name => Buffer.from(name),
    decode(raw) {
      requireCI(raw.length <= 256, 'ZIP name size');
      return Buffer.from(raw).toString('utf8');
    },
  } });
  requireCI(zip.getEntryCount() > 0 && zip.getEntryCount() <= 2048, 'ZIP count');
  let expanded = 0;
  const files = new Map<string, Buffer>();
  for (const entry of zip.getEntries()) {
    const { size, method, flags } = entry.header;
    const name = entry.entryName;
    const mode = entry.attr >>> 16;
    requireCI(name.length <= 256 && name.split('/').every(part => /^[a-zA-Z0-9_-][a-zA-Z0-9._-]*$/.test(part)) &&
      !entry.isDirectory && !files.has(name) && (mode >>> 12 === 8 || mode >>> 12 === 0) && !(mode & 0o111) &&
      !(flags & ~(8 | 2048)) && (method === 0 || method === 8), 'ZIP member');
    expanded += size;
    requireCI(size <= 4 * 1024 * 1024 && expanded <= 16 * 1024 * 1024, 'expanded size');
    const data = entry.getData();
    requireCI(data.length === size, 'member size');
    files.set(name, data);
  }
  return files;
}
