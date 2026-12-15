'use strict';
// Make every picture a static dependency of the mini-game bundle. Phone
// previews must work even when DevTools omits dynamically named resources.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const wechat=path.join(root,'wechat');
const dest=path.join(wechat,'game');
const server=path.join(wechat,'cloudfunctions','friendRoom','generated');
const sheets=['queen','bear','mantis','queen-back','bear-back','mantis-back','mantis-art','citadel','glyphs','logo'];
const sourceDir=path.join(dest,'src');
const sheetPath=name=>path.join(sourceDir,'art-'+name+'.js');
async function buildArt(){
  if(!process.argv.includes('--config-only')||!sheets.every(name=>fs.existsSync(sheetPath(name)))){
    const sharp=require('sharp');
    const widths={'mantis-art':180,logo:768,citadel:1500,glyphs:768};
    for(const name of sheets){
      const source=sharp(path.join(root,'assets',name+'.png')).resize({width:widths[name]||900});
      const jpeg=['citadel','glyphs','mantis-art'].includes(name);
      const data=await (jpeg?source.jpeg({quality:86,mozjpeg:true}):
        source.png({palette:true,colours:256,dither:.35,effort:5})).toBuffer();
      const uri='data:image/'+(jpeg?'jpeg':'png')+';base64,'+data.toString('base64');
      fs.writeFileSync(sheetPath(name),'module.exports='+JSON.stringify(uri)+';\n');
    }
  }
  // Keep individual source files small and decode at most two images at once.
  const imports=sheets.map(name=>"  '"+name+"':()=>require('./art-"+name+"')");
  fs.writeFileSync(path.join(sourceDir,'images.js'),'module.exports={\n'+imports.join(',\n')+'\n};\n');
}
function configure(){
  const file=path.join(wechat,'local.json');
  const config=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')):{};
  const {appid='',env=''}=config;
  if(Object.keys(config).some(key=>!['appid','env'].includes(key)) ||
    typeof appid!=='string' || (appid && !/^wx[0-9a-f]{16}$/i.test(appid)) ||
    typeof env!=='string' || (env && !/^[\w-]{3,72}$/.test(env))) {
    throw Error('wechat/local.json 只接受小游戏 appid 和可选的云开发环境 env。请勿填写密钥。');
  }
  const projectFile=path.join(wechat,'project.config.json');
  const base=require('../wechat/project.template.json');
  const current=fs.existsSync(projectFile)?JSON.parse(fs.readFileSync(projectFile,'utf8').replace(/^\uFEFF/,'')):{};
  const project={...base,...current,cloudfunctionRoot:base.cloudfunctionRoot,
    setting:{...base.setting,...current.setting}};
  const pack=project.packOptions??{};
  const legacy=new Set(sheets.map(name=>'assets/'+name+'.webp'));
  const include=(pack.include??[]).filter(item=>item.type!=='file'||!legacy.has(item.value));
  const ignore=[...(pack.ignore??[])];
  // An old checkout can still contain the generated WebP cache.
  if(!ignore.some(item=>item.type==='folder'&&item.value==='assets')){
    ignore.push({type:'folder',value:'assets'});
  }
  project.packOptions={...pack,include,ignore};
  if(appid){
    project.appid=appid;delete project.isGameTourist;
    project.setting.urlCheck=true;
  } else if(!current.isGameTourist){
    project.appid=base.appid;
    project.setting.urlCheck=base.setting.urlCheck;
  }
  const write=(name,contents)=>fs.writeFileSync(name,contents+'\n');
  write(projectFile,JSON.stringify(project,null,2));
  // Do not route guest clients to an environment awaiting its WeChat binding.
  write(path.join(dest,'src','environment.js'),'module.exports='+JSON.stringify(appid?env:'')+';');
  write(path.join(server,'appid.js'),'module.exports='+JSON.stringify(appid)+';');
  console.log(appid&&env?'WeChat + CloudBase':appid?'WeChat (solo)':env?'Guest simulator (cloud pending AppID)':'Guest simulator');
}
async function build(){
  fs.mkdirSync(sourceDir,{recursive:true});
  fs.mkdirSync(server,{recursive:true});
  configure();
  for(const name of ['room','duel'])fs.copyFileSync(path.join(root,'src',name+'.js'),path.join(server,name+'.js'));
  for(const name of ['duel','arena','audio','mini','mini-view']){
    fs.copyFileSync(path.join(root,'src',name+'.js'),path.join(dest,'src',name+'.js'));
  }
  await buildArt();
  let size=0;
  for(const dir of [dest,path.join(dest,'src')]){
    for(const file of fs.readdirSync(dir,{withFileTypes:true}))if(file.isFile())size+=fs.statSync(path.join(dir,file.name)).size;
  }
  console.log('WeChat preview',size,'bytes in',dest);
  if(size>4*1024*1024)throw Error('Preview exceeds the packaging target');
}
build().catch(e=>{console.error(e);process.exitCode=1;});
