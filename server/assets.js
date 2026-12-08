import { readdir, readFile } from 'node:fs/promises';

const directory = new URL('../web/', import.meta.url);
const mime = { html: 'text/html', js: 'text/javascript', css: 'text/css' };

export async function loadAssets() {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = entries.filter(entry => entry.isFile() && /\.(html|js|css)$/.test(entry.name));
  return new Map(await Promise.all(files.map(async ({ name }) => {
    const path = name === 'index.html' ? '/' : `/assets/${name}`;
    const type = `${mime[name.split('.').pop()]}; charset=utf-8`;
    return [path, { type, buffer: await readFile(new URL(name, directory)) }];
  })));
}
