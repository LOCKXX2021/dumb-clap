'use strict';
(() => {
  const canvas=document.querySelector('canvas'), main=document.querySelector('main');
  const status=document.querySelector('#status');
  const local=location.hostname==='127.0.0.1' || location.hostname==='localhost';
  const incoming=new URLSearchParams(location.search).get('room');
  const access=location.protocol!=='file:';
  const load=src=>new Promise((resolve,reject)=>{
    const img=new Image();
    img.onload=()=>resolve(img);
    img.onerror=()=>reject(Error('图片加载失败'));
    img.src=src;
  });
  const storage=(store,name,value)=>{
    try {
      const k='dumb-clap-'+name;
      if(value!==undefined)store.setItem(k,JSON.stringify(value));
      return JSON.parse(store.getItem(k));
    } catch { return null; }
  };
  let last='', game;
  const host={
    canvas, local, incoming, desktop:true, requestFrame:fn=>requestAnimationFrame(fn),
    clock:()=>Date.now(), hidden:()=>document.hidden, image:k=>load('assets/'+k+'.png'),
    newId:()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join(''),
    save:(key,value)=> storage(key==='seat'?sessionStorage:localStorage,key,value),
    size:()=>({width:innerWidth,height:innerHeight,ratio:devicePixelRatio}),
    makeAudio:()=>new AudioContext({latencyHint:'interactive'}),
    qr:code=>load('/qr?room='+code),
    copy:async text=>{
      try {await navigator.clipboard.writeText(text);}
      catch {
        const t=document.createElement('textarea');
        t.value=text;
        t.style.userSelect='text';document.body.appendChild(t);t.select();
        const ok=document.execCommand('copy');t.remove();
        if(!ok)window.prompt('邀请好友',text);
      }
    },
    newGuest:code=>window.open('/?room='+code,'_blank','noopener,popup=yes,width=1060,height=640'),
    remember:code=>{
      if(!access)return;
      history.replaceState(null,'',location.pathname+(code?'?room='+code:''));
    },
    async send(data){
      if(!access)return {error:'请双击「开始试玩.cmd」开启好友房'};
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),2700);
      try{
        const r=await fetch('/api',{method:'POST',signal:controller.signal,
          headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
        if(!r.ok) throw Error('无法连接房间');
        return await r.json();
      } finally {clearTimeout(timer);}
    },
    surface(state,buttons,w,h,message) {
      if(status.textContent!==message)status.textContent=message;
      const signature=state+'|'+w+'|'+h+'|'+buttons.map(b=>[b.label,b.x,b.y,b.w,b.h].join(',')).join('|');
      if(last===signature)return;
      last=signature;
      const active=document.activeElement?.getAttribute('aria-label');
      main.replaceChildren();
      main.dataset.screen=state;
      for(const b of buttons) {
        const el=document.createElement('button');
        el.setAttribute('aria-label',b.label);
        Object.assign(el.style,{left:100*b.x/w+'%',top:100*b.y/h+'%',width:100*b.w/w+'%',height:100*b.h/h+'%'});
        el.onclick=()=>{el.blur();game.tap(b.label);};
        main.appendChild(el);
        if(b.label===active)el.focus();
      }
    }
  };
  game=startMini(host,Duel,Arena,AudioKit,createView);
  game.ready.then(()=>document.querySelector('#loading').remove()).catch(()=>{
    document.querySelector('#loading span').textContent='场地加载失败，请刷新重试';
  });
  addEventListener('resize',game.resize);
  document.addEventListener('visibilitychange',()=>document.hidden?game.hide():game.show());
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target.tagName==='BUTTON')return;
    if(game.key(e.key.toLowerCase()))e.preventDefault();
  });
})();
