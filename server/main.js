import { makeServer } from './service.js';
import { defaultPort } from '../runtime.js';

const port = Number(process.env.PORT ?? defaultPort);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('端口超出范围。');
const server = await makeServer();
server.listen(port, process.env.HOST ?? '127.0.0.1', () => {
  console.log(`http://${process.env.HOST ?? '127.0.0.1'}:${port}`);
});
