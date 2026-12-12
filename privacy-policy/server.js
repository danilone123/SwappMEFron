const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const page = fs.readFileSync(path.join(__dirname, 'index.html'));
const port = Number(process.env.PORT) || 3000;

http.createServer((request, response) => {
  if (request.url !== '/' && request.url !== '/privacy') {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
    return;
  }

  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  response.end(page);
}).listen(port, '0.0.0.0', () => {
  console.log(`Privacy policy available on port ${port}`);
});
