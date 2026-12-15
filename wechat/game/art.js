'use strict';
// Both paths use the same bytes bundled with the game. No network or album
// permissions are needed. Some phone runtimes accept file URLs only.
const sheets=require('./src/images');

function decode(wx,src){
  return new Promise((resolve,reject)=>{
    const image=wx.createImage();
    let done=false;
    const finish=ok=>{
      if(done)return;
      done=true;
      clearTimeout(timer);
      if(ok&&image.width>0&&image.height>0)resolve(image);
      else reject(new Error('decode'));
    };
    const timer=setTimeout(()=>finish(false),4000);
    image.onload=()=>finish(true);
    image.onerror=()=>finish(false);
    try{image.src=src;}catch{finish(false);}
  });
}

module.exports=async function loadImage(wx,key){
  const uri=sheets[key]();
  try{
    return await decode(wx,uri);
  }catch{
    const fs=wx.getFileSystemManager();
    const ext=uri.startsWith('data:image/png;')?'png':'jpg';
    const file=wx.env.USER_DATA_PATH+'/dumb-clap-'+key+'.'+ext;
    fs.writeFileSync(file,uri.slice(uri.indexOf(',')+1),'base64');
    return decode(wx,file);
  }
};
