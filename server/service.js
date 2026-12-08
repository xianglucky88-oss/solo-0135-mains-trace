import { createServer } from 'node:http';
import { loadAssets } from './assets.js';
import { InputError } from './errors.js';
import { json } from './response.js';
import { route } from './route.js';

export async function makeServer() {
  const assets = await loadAssets();
  return createServer({ requestTimeout: 20_000, headersTimeout: 10_000 }, (request, response) => {
    route(request, response, assets).catch(error => {
      if (response.destroyed) return;
      if (error instanceof InputError) json(response, error.status, { error: error.message });
      else {
        console.error(error);
        json(response, 500, { error: '计算未完成。' });
      }
    });
  });
}
