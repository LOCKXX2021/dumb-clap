// Offline distribution. Run with Node only. No bundler or web server is required.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const images = {};
const scripts = [];
const html = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_,file) => {
    const css = read(file).replace(/url\('\.\.\/assets\/([a-z-]+)\.png'\)/g,'var(--art-$1)');
    return '<style>\n'+css+'\n</style>';
  })
  .replace(/  <script defer src="([^"]+)"><\/script>/g, (_,file) => {
    scripts.push(read(file).replace(/'assets\/([a-z-]+)\.png'/g,'artUrls["$1"]'));
    return '';
  })
  .replace(/(src|href)="assets\/([a-z-]+)\.png"/g, 'data-$1="$2"');
// Keep unused artwork from earlier releases out of the portable game.
const references = [html,...scripts].join('\n');
for (const match of references.matchAll(/(?:--art-|artUrls\["|data-(?:src|href)=")([a-z-]+)/g)) {
  const name = match[1];
  if (!images[name]) images[name] = fs.readFileSync(path.join(root,'assets',name+'.png')).toString('base64');
}
const boot = `
(() => {
  const artUrls = {};
  const files = ${JSON.stringify(images)};
  for (const [key, data] of Object.entries(files)) {
    const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
    const url = artUrls[key] = URL.createObjectURL(new Blob([bytes],{type:'image/png'}));
    document.documentElement.style.setProperty('--art-' + key,'url("' + url + '")');
  }
  for (const el of document.querySelectorAll('[data-src]')) el.src = artUrls[el.dataset.src];
  for (const el of document.querySelectorAll('[data-href]')) el.href = artUrls[el.dataset.href];
  ${scripts.join('\n')}
})();`;
if (/assets\//.test(html) || scripts.some(s=>s.includes('assets/'))) throw new Error('External asset reference left in build');
const result = html.replace('</body>', () => '<script>\n' + boot + '\n</script>\n</body>');
const dest = path.join(root,'dumb clap.html');
fs.writeFileSync(dest, result);
console.log('Built',dest,fs.statSync(dest).size,'bytes');
