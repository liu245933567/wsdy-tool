import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function getMonorepoRoot(fromDir?: string) {
  let dir =
    fromDir ?? path.dirname(fileURLToPath(import.meta.url));
  while (dir !== path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, 'pnpm-workspace.yaml'))) {
      return dir;
    }
    dir = path.dirname(dir);
  }
  throw new Error('Could not find monorepo root (pnpm-workspace.yaml)');
}
