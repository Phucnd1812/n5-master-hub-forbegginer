const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const root = path.resolve(__dirname,'..');
const scope = '/n5-master-hub-forbegginer/';
const host = process.env.N5_PREVIEW_HOST || '127.0.0.1';
const port = Number(process.env.N5_PREVIEW_PORT || 3000);
const types = {
  '.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css',
  '.json':'application/json','.webmanifest':'application/manifest+json','.bin':'application/octet-stream',
  '.png':'image/png','.webp':'image/webp','.woff':'font/woff','.woff2':'font/woff2',
};
const cloud = 'const N5_CLOUD_URL=';
const key = 'const N5_CLOUD_KEY=';
const original = fs.readFileSync(path.join(root,'index.html'),'utf8');
const mascot = process.env.N5_USAGI_PREVIEW==='1' && host==='127.0.0.1' &&
  fs.existsSync(path.join(root,'assets/mascots/usagi/manifest.json'));
const shell = original
  .replace('<head>',mascot?'<head>\n<meta name="n5-usagi-preview" content="enabled">':'<head>')
  .replace(/const N5_CLOUD_URL='[^']+';/,cloud+"'"+scope+"preview-cloud';")
  .replace(/const N5_CLOUD_KEY='[^']+';/,key+"'preview-disabled';")
  .replace('function n5CloudPanel(){','function n5CloudPanel(){return \'<p class="n5-result-note">Đồng bộ đã tắt trong bản xem thử.</p>\';');
if (!shell.includes(cloud+"'"+scope+"preview-cloud'") || !shell.includes(key+"'preview-disabled'") ||
    !shell.includes('Đồng bộ đã tắt trong bản xem thử.')) {
  throw new Error('Preview could not disable production Cloud Sync.');
}
const policy = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; " +
  "img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; " +
  "media-src 'self' blob:; object-src 'none'; form-action 'self'; base-uri 'self'";

http.createServer((req,res)=>{
  const {pathname}=new URL(req.url,'http://localhost');
  res.setHeader('Content-Security-Policy',policy);
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cache-Control','no-store');
  if (pathname==='/') return res.writeHead(302,{Location:scope}).end();
  if (pathname.startsWith(scope+'preview-cloud/')) return res.writeHead(503).end();
  if (!pathname.startsWith(scope) || !['GET','HEAD'].includes(req.method)) return res.writeHead(404).end();
  const asset=pathname.slice(scope.length) || 'index.html';
  if (asset==='index.html') return res.writeHead(200,{'Content-Type':types['.html']}).end(shell);
  if (!/^(?:assets\/[a-zA-Z0-9_./-]+|pwa\.js|sw\.js|manifest\.webmanifest)$/.test(asset)) {
    return res.writeHead(404).end();
  }
  if (asset.startsWith('assets/mascots/usagi/') && !mascot) return res.writeHead(404).end();
  const type=types[path.extname(asset)];
  const candidate=path.resolve(root,asset);
  if (!type || !candidate.startsWith(root+path.sep)) return res.writeHead(404).end();
  fs.realpath(candidate,(error,file)=>{
    if (error || !file.startsWith(root+path.sep)) return res.writeHead(404).end();
    fs.stat(file,(statError,stats)=>{
      if (statError || !stats.isFile()) return res.writeHead(404).end();
      res.writeHead(200,{'Content-Type':type,'Content-Length':stats.size});
      if (req.method==='HEAD') return res.end();
      fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
    });
  });
}).listen(port,host,()=>process.stdout.write('N5 Master Hub preview listening on port '+port+scope+'\n'));
