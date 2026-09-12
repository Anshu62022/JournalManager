import fs from 'node:fs';
import path from 'node:path';

const uploadsRoot = path.resolve(process.cwd(), 'data', 'uploads');

/**
 * Resolves a fixture by its displayed filename, regardless of which field-specific
 * folder contains it. Filenames must be unique across the uploads tree.
 */
export function resolveUploadFile(fileName: string): string {
  const matches: string[] = [];
  const pending = [uploadsRoot];

  while (pending.length > 0) {
    const directory = pending.pop()!;
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const candidate = path.join(directory, entry.name);
      if (entry.isDirectory()) pending.push(candidate);
      else if (entry.isFile() && entry.name === fileName) matches.push(candidate);
    }
  }

  if (matches.length === 0) {
    throw new Error(`Upload file not found in ${uploadsRoot}: ${fileName}`);
  }
  if (matches.length > 1) {
    throw new Error(`Upload filename must be unique across field folders: ${fileName}`);
  }
  return matches[0];
}
