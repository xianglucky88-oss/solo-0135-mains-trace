import { readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const sources = ['runtime.js'];
for (const dir of ['domain', 'server', 'web', 'tools']) {
  const contents = await readdir(new URL(`${dir}/`, root));
  sources.push(...contents.filter(name => name.endsWith('.js')).map(name => `${dir}/${name}`));
}
for (const source of sources) {
  const result = spawnSync(process.execPath, ['--check', fileURLToPath(new URL(source, root))], { stdio: 'inherit' });
  if (result.status !== 0) process.exit(1);
}
await import('../server/service.js');
console.log(`构建检查通过 · ${sources.length} 个 JavaScript 文件`);
