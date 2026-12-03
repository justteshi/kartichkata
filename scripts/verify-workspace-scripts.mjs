import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// Follow the directory depths in pnpm-workspace.yaml, including future cards.
const directories = (path) => readdirSync(path, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name !== 'node_modules')
  .map((entry) => join(path, entry.name));
const paths = [...directories('apps'), ...directories('packages'),
  ...directories('cards').flatMap(directories)];
for (const path of paths) {
  let pkg;
  try { pkg = JSON.parse(readFileSync(join(path, 'package.json'), 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') continue; throw error; }
  for (const script of process.argv.slice(2)) {
    if (!pkg.scripts?.[script]) throw new Error(`${pkg.name} is missing the required ${script} script`);
  }
}
