// Each pose has its own painted keyframe. Coordinates are measured in the source
// atlas: [left, top, right, bottom, horizontal anchor, baseline at the feet].
const POSES = [
  [
    [0,0,512,512,255,498], [512,0,1024,512,744,498], [1024,0,1536,512,1242,498],
    [0,512,511,1024,230,1005], [512,512,900,1024,684,1004], [916,512,1536,1024,1204,998]
  ],
  [
    [0,0,512,512,266,500], [512,0,1024,512,770,498], [1024,0,1536,512,1272,498],
    [0,512,512,1024,269,1001], [520,512,1000,1024,780,1001], [964,512,1536,1024,1296,998]
  ]
];
const TEAMS = ['#08dfff', '#ff572c'];
const TAU = 2 * Math.PI;
const clamp01 = value => Math.max(0, Math.min(1, value));
const easeOut = n => 1 - Math.pow(1 - clamp01(n), 3);
const mix = (a, b, amount) => a + (b - a) * amount;

class Arena {
  constructor(canvas) {
    this.canvas = canvas;
    this.c = canvas.getContext('2d');
    this.atlases = ['assets/blue.png','assets/red.png'].map(path => {
      const image = new Image();
      image.src = path;
      return image;
    });
    const map = new Image();
    map.src = 'assets/arena.png';
    this.ready = Promise.all([...this.atlases, map, document.getElementById('logo')].map(i => i.decode()));
    this.confetti = Array.from({length: 63}, (_, i) => ({
      x: Math.random(), y: Math.random(), speed: .038 + .07 * Math.random(),
      spin: Math.random() * TAU, scale: .6 + Math.random() * .9,
      color: ['#f64348','#ffc31e','#fff7ca','#00ddff','#235fff'][i%5]
    }));
    this.resize();
    new ResizeObserver(() => this.resize()).observe(canvas);
  }

  resize() {
    const w = this.w = this.canvas.clientWidth;
    const h = this.h = this.canvas.clientHeight;
    this.scale = Math.min(2, window.devicePixelRatio, 2550 / w);
    this.canvas.width = Math.round(w * this.scale);
    this.canvas.height = Math.round(h * this.scale);
    this.c.setTransform(this.scale,0,0,this.scale,0,0);
    this.c.imageSmoothingQuality = 'medium';
    this.tall = w <= h;
    this.side = this.tall ? .195 : .235;
    this.canvas.parentElement.style.setProperty('--side', this.side * 100 + '%');
  }

  ellipse(x, y, rx, ry, color, line = 0) {
    const c = this.c;
    c.beginPath();
    c.ellipse(x, y, Math.max(0,rx), Math.max(0,ry), 0, 0, TAU);
    if (line) {
      c.strokeStyle = color;
      c.lineWidth = line;
      c.stroke();
    } else {
      c.fillStyle = color;
      c.fill();
    }
  }
  glow(x,y,r,color,amount = 1) {
    const c = this.c;
    const g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(.18, color);
    g.addColorStop(1, color + '00');
    c.save();
    c.globalAlpha *= amount;
    this.ellipse(x,y,r,r,g);
    c.restore();
  }
  wind(time) {
    const c = this.c;
    const unit = Math.min(this.h, this.w) / 800;
    for (const flake of this.confetti) {
      const y = (flake.y + time * flake.speed) % 1;
      const x = ((flake.x + .023 * time) % 1) * this.w + Math.sin(flake.spin + y * 9) * 36 * unit;
      const rot = time * (flake.speed * 38) + flake.spin;
      c.save();
      c.globalAlpha = .84 * clamp01((1 - y) * 5);
      c.translate(x, y * this.h * .91 - 9);
      c.rotate(rot);
      c.fillStyle = flake.color;
      c.fillRect(0,0,9 * unit * flake.scale,4 * unit * Math.cos(rot * 1.8));
      c.restore();
    }
  }
  shadow(x,y,size,side,lift) {
    const c = this.c;
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    c.globalAlpha = clamp01(.94 - 2 * lift / size);
    const g = c.createRadialGradient(0,0,.01,0,0,.52);
    g.addColorStop(0, '#061033d9');
    g.addColorStop(.68, '#05133c66');
    g.addColorStop(1, '#06133400');
    c.save();
    c.scale(1,.15);
    this.ellipse(0,0,.52,.52,g);
    c.restore();
    this.ellipse(0,0,.434,.061,TEAMS[side] + '35');
    this.ellipse(0,0,.434,.061,TEAMS[side] + 'b9',.004);
    this.ellipse(0,0,.451,.065,'#ffffff94',.002);
    c.restore();
  }
  person(side, pose, x, y, size) {
    const c = this.c;
    const [left,top,right,bottom,pivot,base] = POSES[side][pose];
    const s = size / (side ? 496 : 490);
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.translate(-pivot,-base);
    // The red guard's boot and the punching hand share a few atlas columns.
    if (side && pose >= 4) {
      const cut = pose === 4 ? 967 : 1002;
      c.beginPath();
      c.rect(left,top,(pose === 4 ? cut : right) - left,310);
      c.rect(pose === 4 ? left : cut,top + 310,right - (pose === 4 ? left : cut),202);
      c.clip();
    }
    c.drawImage(this.atlases[side], left,top,right-left,bottom-top, left,top,right-left,bottom-top);
    c.restore();
  }
  // Short, deterministic ballistic sparks, so a pause never advances an effect.
  sparks(x,y,r,progress,color,count) {
    const c = this.c;
    if (progress < 0 || progress >= 1) return;
    c.save();
    c.globalAlpha = 1 - progress * progress;
    for (let j = 0; j < count; j++) {
      const angle = 2.4 * j;
      const speed = (.36 + .64 * ((j * 157) % 29) / 29) * r;
      const d = speed * (progress + .12);
      const len = r * (.16 - .1 * progress) * (j%3 ? 1 : 1.4);
      c.save();
      c.translate(x + Math.cos(angle) * d, y + Math.sin(angle) * d + r * .46 * progress * progress);
      c.rotate(angle + progress * .26);
      c.fillStyle = j%3 ? color : '#fffbd4';
      c.beginPath();
      c.moveTo(0,0);
      c.lineTo(-len,.013*r);
      c.lineTo(-len*1.72,0);
      c.lineTo(-len,-.013*r);
      c.closePath();
      c.fill();
      c.restore();
    }
    c.restore();
  }
  shield(x,y,r,amount) {
    const c = this.c;
    if (amount <= 0) return;
    c.save();
    c.globalAlpha = amount;
    c.translate(x,y);
    c.scale(.58,1);
    const g = c.createRadialGradient(0,0,r*.2,0,0,r);
    g.addColorStop(0,'#2482ff22');
    g.addColorStop(.82,'#219dff77');
    g.addColorStop(1,'#7efffff5');
    this.ellipse(0,0,r,r,g);
    c.save();
    c.clip();
    c.strokeStyle = '#a9efff68';
    c.lineWidth = .006*r;
    const cell = r*.155;
    for (let row=-4; row<=4; row++) {
      for (let col=-5; col<=5; col++) {
        const cx = col*1.5*cell;
        const cy = (row + (col%2 ? .5 : 0))*Math.sqrt(3)*cell;
        c.beginPath();
        for (let j=0; j<6; j++) {
          c.lineTo(cx + Math.cos(j*TAU/6)*cell,cy + Math.sin(j*TAU/6)*cell);
        }
        c.closePath();
        c.stroke();
      }
    }
    c.restore();
    c.beginPath();
    c.arc(0,0,r*.93,3.7,5.22);
    c.strokeStyle = '#faffffb5';
    c.lineWidth = r*.036;
    c.stroke();
    this.ellipse(0,0,r,r,'#eeffff',.014*r);
    this.ellipse(0,0,r*1.05,r*1.05,'#36dbff',.018*r);
    c.restore();
  }
  shot(x,y,r,color,dir,progress) {
    const c = this.c;
    c.save();
    c.translate(x,y);
    c.scale(dir,1);
    const tail = c.createLinearGradient(-r*3,0,0,0);
    tail.addColorStop(0,color+'00');
    tail.addColorStop(.8,color);
    tail.addColorStop(1,'#ffffff');
    c.fillStyle = tail;
    for (let j=-2; j<=2; j++) {
      c.beginPath();
      c.moveTo(-r*(j===0 ? 4.8 : 2.6),r*j*.5);
      c.lineTo(0,r*(j*.32-.36));
      c.lineTo(0,r*(j*.32+.36));
      c.fill();
    }
    this.glow(0,0,r*1.95,color);
    const core = c.createRadialGradient(r*.32,-r*.12,0,0,0,r);
    core.addColorStop(0,'white');
    core.addColorStop(.45,'#eaffff');
    core.addColorStop(.72,color);
    core.addColorStop(1,color+'88');
    this.ellipse(0,0,r,r*.95,core);
    c.strokeStyle = '#fffef4';
    c.lineCap = 'round';
    c.lineWidth = .1*r;
    for (let j=0; j<3; j++) {
      const angle = progress*4 + j*TAU/3;
      c.beginPath();
      c.arc(0,0,r*.91,angle,angle+1.45);
      c.stroke();
    }
    for (let j=0; j<12; j++) {
      const px = (j*1.33 + progress * 4.3) % 4;
      const py = (j%2 ? -1 : 1) * (.54 + (j%6) * .14);
      c.fillStyle = j%3 ? '#ffffffdb' : color;
      c.fillRect(-px*r,py*r,r*.56,r*.042);
    }
    c.restore();
  }

  draw(state, time, p) {
    const {w,h,c,tall} = this;
    if (!w || !h) return;
    const home = state.page === 'home';
    const end = state.page === 'end';
    const reduced = state.prefs.motion === 'reduced';
    const action = !home && state.beat === 2;
    const res = action ? state.result : null;
    const living = !home && !end;
    const hitTime = .39;
    const t = (p - hitTime) / (1 - hitTime);
    const size = tall ? Math.min(.415*w,.38*h) : Math.min(h * (home ? .604 : .505), w * (home ? .34 : .32));
    const edge = w * (home ? (tall ? .183 : .194) : this.side);
    const base = h * (tall ? (home ? .638 : .68) : (home ? .787 : .774));
    const dist = Math.max(0, (w*.5 - edge) - size*.63);
    const lunge = Math.min(dist*.35, size*.28);
    const impact = action && (res.hit >= 0 || res.kind === 'clash' || res.kind === 'block');
    const heavy = action && res.used.includes(3);
    const shake = !reduced && impact && t >= 0 ? Math.pow(1-t,5) * size * (heavy ? .034 : .02) : 0;
    c.clearRect(0,0,w,h);
    c.save();
    if (!reduced) this.wind(time);
    if (shake) c.translate(Math.sin(t*83)*shake,Math.cos(t*77)*shake*.68);

    const active = [];
    for (let i=0; i<2; i++) {
      const dir = i ? -1 : 1;
      const start = i ? w - edge : edge;
      let pose = 0, x = start, lift = 0;
      let clap = -1;
      const move = res ? res.used[i] : -1;
      if (home && !reduced) {
        // Brief warm-up beats show the signature gesture, with both feet planted.
        const f = time % 8.4;
        if (f > 4 && f < 5.38) clap = ((f-4) % .69) / .69;
      } else if (living && !action) {
        clap = p;
      }
      if (clap >= 0 && clap < .32) pose = 1;
      if (action) {
        const advance = easeOut(p/.26) * (1 - easeOut((p-.73)/.27));
        if (p < .88 || end) pose = [3,4,5,5][move];
        if (move >= 2) {
          x += dir * lunge * advance;
          lift = reduced ? 0 : .028 * size * Math.sin(Math.PI * clamp01(p/.26));
        }
        if (i === res.hit && t >= 0) {
          pose = t < .78 || res.winner >= 0 ? 2 : 0;
          const recoil = Math.sin(Math.PI * clamp01((t-.08)/.8));
          x = start - dir * recoil * size * (reduced ? .02 : .112);
          lift = reduced ? 0 : Math.sin(Math.PI * clamp01((t-.08)/.60)) * size*.078;
        }
      }
      active.push({dir, start, pose, x, y: base-lift, move, clap});
      this.shadow(x,base,size,i,lift);
    }
    active.forEach((actor,i) => {
      const {dir,x,y,pose,clap} = actor;
      const color = TEAMS[i];
      this.person(i,pose,x,y,size);
      if (clap >= 0 && clap < .46 && !reduced) {
        const ax = x + dir * size*.16;
        const ay = y - size*.76;
        this.glow(ax,ay,.16*size,color,(1-clap/.46)*.75);
        this.sparks(ax,ay,size*.26,clap/.46,'#ffe461',10);
      }
      if (pose === 3) {
        const ax = x + (i ? -.01 : .04)*size;
        const ay = y - size*.45;
        const r = size * (.077 + .05*Math.sin(Math.PI*p));
        this.glow(ax,ay,r*1.55,color);
        if (!reduced) {
          for (let j=0; j<16; j++) {
            const f = (p + j/16) % 1;
            const d = (1-f)*size*.39;
            this.ellipse(ax + d*Math.cos(j*2.4+f),ay + d*Math.sin(j*2.4+f),.008*size,.008*size,color);
          }
        }
      }
      if (pose === 4) this.shield(x+dir*.22*size,y-.52*size,.415*size,clamp01(7*p)*clamp01(6*(.9-p)));
    });
    if (impact) {
      const defender = res.kind === 'clash' ? -1 : res.used[0] > res.used[1] ? 1 : 0;
      const goal = defender === -1 ? w/2 : active[defender].start + active[defender].dir * size * (res.kind === 'block' ? .395 : .12);
      const y = base - size*.653;
      for (const {x,dir,move} of active) {
        if (move < 2 || p < .112 || t >= 0) continue;
        const side = dir > 0 ? 0 : 1;
        const f = clamp01((p - .112) / (hitTime - .112));
        const from = x + dir * size*.546;
        if (defender === side && f > .5) continue;
        const target = defender === side ? w/2 : goal;
        const travel = defender === side ? 2*f : f;
        const sx = mix(from,target,travel);
        this.shot(sx,y,(move === 3 ? .126 : .088) * size,move === 3 ? '#b03eff' : TEAMS[side],dir,f);
      }
      if (t >= 0 && t < 1) {
        const hue = res.kind === 'block' ? '#4ee5ff' : heavy ? '#ce79ff' : '#ffae2a';
        if (!reduced) {
          const force = 1-easeOut(t/.82);
          this.glow(goal,y,size*(heavy ? .72 : .52),hue,force);
          this.ellipse(goal,y,size*(.12+.37*t),size*(.12+.37*t),'rgba(255,255,255,'+force+')',size*.015);
          this.sparks(goal,y,size*.65,t,hue,34);
        }
        if (res.hit !== -1) {
          const tx = active[res.hit].start + active[res.hit].dir * .26*size;
          c.font = 'italic 1000 '+Math.round(size*.158)+'px "Segoe UI",sans-serif';
          c.textAlign = 'center';
          c.lineJoin = 'round';
          c.lineWidth = .027 * size;
          c.strokeStyle = '#121834';
          c.fillStyle = '#fff26b';
          const ty = base - size * (.735 + .19 * easeOut(t));
          c.strokeText('−1',tx,ty);
          c.fillText('−1',tx,ty);
        }
      }
    }
    c.restore();
  }
}
