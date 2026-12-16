'use strict';
// Bundle the same launcher, game and art as the web app, with no HTTP requests.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=(file,encoding='utf8')=>fs.readFileSync(path.join(root,file),encoding);
const files={};
for(const id of require('../src/mini').resources){
  files[id]='data:image/png;base64,'+read('assets/'+id+'.png','base64');
}
const html=read('index.html')
  .replace(/  <link rel="icon".*>\r?\n/,'')
  .replace('src="assets/logo.png"','id="loadingLogo"')
  .replace(/<script src="(src\/[\w-]+\.js)"><\/script>/g,(_,file)=>
    '<script>\n'+read(file).replace(/<\/script/gi,'<\\/script')+'\n</script>')
  .replace('  <script>',()=>'<script>\nwindow.clapArt='+JSON.stringify(files)+
    ';\ndocument.getElementById("loadingLogo").src=window.clapArt.logo;\n</script>\n  <script>');
if(/<(?:script|img|link)\s+(?:src|href)=/.test(html)||!html.includes('window.clapArt='))throw Error('Incomplete bundle');
fs.writeFileSync(path.join(root,'dumb clap.html'),html);
console.log('Built offline game',Buffer.byteLength(html),'bytes');
