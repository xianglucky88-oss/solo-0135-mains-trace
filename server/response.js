export function respond(response, status, type, buffer) {
  response.writeHead(status, {
    'Content-Type': type,
    'Content-Length': Buffer.byteLength(buffer),
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
  });
  response.end(buffer);
}

export function json(response, status, value) {
  respond(response, status, 'application/json; charset=utf-8', JSON.stringify(value));
}
