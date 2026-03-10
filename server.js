const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 3000;

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
};

function proxyYahoo(reqUrl, res) {
    const yahooPath = reqUrl.replace('/api/yahoo/', '');
    const yahooUrl = `https://query1.finance.yahoo.com/${yahooPath}`;

    https.get(yahooUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (yahooRes) => {
        // Yahoo bazen redirect yapabilir
        if (yahooRes.statusCode >= 300 && yahooRes.statusCode < 400 && yahooRes.headers.location) {
            https.get(yahooRes.headers.location, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (redirectRes) => {
                res.writeHead(redirectRes.statusCode, {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                });
                redirectRes.pipe(res);
            }).on('error', () => {
                res.writeHead(502, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Yahoo redirect hatası' }));
            });
            return;
        }

        res.writeHead(yahooRes.statusCode, {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
        });
        yahooRes.pipe(res);
    }).on('error', (err) => {
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Yahoo bağlantı hatası: ' + err.message }));
    });
}

function serveStatic(reqUrl, res) {
    let filePath = reqUrl === '/' ? '/index.html' : reqUrl.split('?')[0];
    const fullPath = path.join(__dirname, filePath);

    // Güvenlik: dizin dışına çıkmayı engelle
    if (!fullPath.startsWith(__dirname)) {
        res.writeHead(403).end('Forbidden');
        return;
    }

    fs.readFile(fullPath, (err, data) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('Not found');
            return;
        }
        const ext = path.extname(fullPath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
    });
}

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url);
    const pathname = parsedUrl.pathname + (parsedUrl.search || '');

    // CORS preflight
    if (req.method === 'OPTIONS') {
        res.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
        });
        res.end();
        return;
    }

    // Yahoo Finance proxy
    if (pathname.startsWith('/api/yahoo/')) {
        proxyYahoo(pathname, res);
        return;
    }

    // Static dosyalar
    serveStatic(parsedUrl.pathname, res);
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Yatırım Asistanı sunucusu: http://localhost:${PORT}`);
    console.log(`Yahoo Finance proxy: /api/yahoo/...`);
});
