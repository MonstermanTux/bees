import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const outdir = join(process.cwd(), 'node_modules/.tmp');
mkdirSync(outdir, { recursive: true });
const outfile = join(outdir, 'merge.test.mjs');
const rolldown = join(process.cwd(), 'node_modules/.bin/rolldown');

const build = spawnSync(
  rolldown,
  [
    'src/sync/merge.test.ts',
    '--platform',
    'node',
    '--format',
    'esm',
    '--file',
    outfile,
    '--external',
    'node:assert/strict,node:test',
  ],
  { stdio: 'inherit' },
);

if (build.status !== 0) process.exit(build.status ?? 1);

const test = spawnSync(process.execPath, ['--test', outfile], { stdio: 'inherit' });
process.exit(test.status ?? 1);
