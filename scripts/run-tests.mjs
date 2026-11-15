import * as esbuild from 'esbuild';
import { spawn } from 'node:child_process';
import { rm } from 'node:fs/promises';

await rm('tests/.generated', { recursive: true, force: true });
await esbuild.build({
  entryPoints: ['tests/fares.test.ts', 'tests/deals.test.ts', 'tests/search-bar.test.ts', 'tests/visa-security.test.ts', 'tests/security.test.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outdir: 'tests/.generated',
  external: ['node:test', 'node:assert', 'node:assert/strict', 'node:crypto', 'node:zlib', 'node:fs', 'node:fs/promises', 'node:path'],
});

const child = spawn(process.execPath, ['--test', 'tests/.generated/fares.test.js', 'tests/.generated/deals.test.js', 'tests/.generated/search-bar.test.js', 'tests/.generated/visa-security.test.js', 'tests/.generated/security.test.js'], { stdio: 'inherit' });
child.on('exit', (code) => process.exit(code ?? 1));
