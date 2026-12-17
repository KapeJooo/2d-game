const sx = x => x*32, sy = (x, y) => y*32;
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const $ = id => document.getElementById(id);
const opts = { quality:'medium', tap:true, ...load('manor3-opts') };
const houseLevel = load("manor7-level") === 2 ? 2 : 1;
const extra = houseLevel === 2 ? 32 : 0;
const stick = { x:0, y:0 };

class Manor extends Phaser.Scene {
  preload() { preloadArt(this); }
  create() {
    this.p = load('manor3-pos') || {x:24, y:27}; if(blocked(this.p.x,this.p.y)) this.p={x:24,y:27}; this.goal = null; this.route = []; this.pinch = 0;
    this.add.image(0, 0, 'ground').setOrigin(0).setDepth(-1e6);
    this.tall = [];
    const part = (k, x, y) => this.add.image(x, y, k).setOrigin(0);
    // Separate facade and walkable porch layers; feet sort above porch.
    this.add.image(600-extra, 690, `v7_${houseLevel}_porch`).setOrigin(0).setDepth(680);
    this.add.image(720, 761, 'h_stairs').setOrigin(0).setDepth(680);
    const walls = [part(`v7_${houseLevel}_walls`,8,106)];
    const wins = [34,238+extra*2].map(x => this.add.sprite(x, 137, 'h_window', 0).setOrigin(0));
    this.door = this.add.sprite(148+extra, 159, 'h_door', 0).setOrigin(0); this.doorF = 0;
    this.house = this.add.container(600-extra, 465, [...walls, ...wins, this.door, part(`v7_${houseLevel}_roof`,0,0)]).setDepth(690);
    this.marker = this.add.ellipse(0,0,22,12,0xffffff,.18).setStrokeStyle(2,0xffffff,.9).setDepth(100000).setVisible(false);
    this.sway = []; this.ripples = [];
    for (let x = 0; x < SIZE; x++) for (let y = 0; y < SIZE; y++) {
      const o = objectAt(x, y);
      if (o) {
        const s = this.add.image(sx(x,y), sy(x,y)+8, o.type).setOrigin(.5,.92).setDepth(sy(x,y)).setScale(.75 + rand(x,y,8)*.45).setFlipX(rand(x,y,6) < .5);
        if (s.height > 80 && o.solid) this.tall.push(s);
        if (['coconut','bamboo','banana','tuft','tallgrass'].includes(o.type)) this.sway.push(s);
      }
      if (riverDist(x, y) < 1.2 && y > cliffY(x)+1 && rand(x,y,9) < .5) this.ripples.push(this.add.sprite(sx(x,y), sy(x,y), 'ripple', 0).setDepth(-9e5));
    }
    const bx = riverX(30)*32;
    this.add.image(bx, 960, 'bridge').setDepth(-8e5);
    this.add.image(bx, 960, 'railf').setDepth(31*32);
    this.hero = this.add.image(0, 0, 'hero').setOrigin(.5,.93);
    const cam = this.cameras.main.startFollow(this.hero, true, .15, .15).setZoom(load('manor3-zoom') || 1.5);
    cam.setBounds(0, 0, SIZE*32, SIZE*32);
    this.zoom = z => { cam.setZoom(Phaser.Math.Clamp(z, .8, 3)); save('manor3-zoom', cam.zoom); };
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT');
    this.input.keyboard.on('keydown-E', () => this.use());
    this.input.on('wheel', (a,b,c,dy) => this.zoom(cam.zoom * (dy > 0 ? .9 : 1.1)));
    let multi = false;
    this.input.on('pointerdown', () => { if (this.input.pointer1.isDown && this.input.pointer2.isDown) multi = true; });
    this.input.on('pointerup', q => {
      if (!multi && opts.tap && q.getDistance() < 12) { this.route = routeTo(this.p,{x:q.worldX/32,y:q.worldY/32}); const end=this.route.at(-1); this.marker.setVisible(!!end); if(end)this.marker.setPosition(end.x*32,end.y*32-porchLift(end.x,end.y)); }
      if (!this.input.pointer1.isDown && !this.input.pointer2.isDown) { multi = false; this.pinch = 0; }
    });
    $('use').onclick = () => this.scene.isActive() ? this.use() : this.game.events.emit('leave');
  }
  nearDoor() { return Math.hypot(this.p.x-24, this.p.y-22.0) < .95; }
  use() { if (this.nearDoor()) { this.goal = null; this.route=[]; this.marker.setVisible(false); this.scene.switch('inside'); } }
  update(time, ms) {
    const dt = Math.min(ms,50)/1000, k = this.keys, a = this.input.pointer1, b = this.input.pointer2;
    if (a.isDown && b.isDown) {
      const d = Math.hypot(a.x-b.x, a.y-b.y);
      if (this.pinch) this.zoom(this.cameras.main.zoom * d/this.pinch);
      this.pinch = d; this.route=[]; this.marker.setVisible(false);
    }
    const ix = (k.D.isDown||k.RIGHT.isDown) - (k.A.isDown||k.LEFT.isDown) || stick.x;
    const iy = (k.S.isDown||k.DOWN.isDown) - (k.W.isDown||k.UP.isDown) || stick.y;
    let dx = 0, dy = 0;
    if (ix || iy) { this.route=[]; this.marker.setVisible(false); dx = ix; dy = iy; }
    else { while(this.route.length && Math.hypot(this.route[0].x-this.p.x,this.route[0].y-this.p.y)<.025) this.route.shift(); if(this.route.length){dx=this.route[0].x-this.p.x;dy=this.route[0].y-this.p.y;}else this.marker.setVisible(false); }
    const l = Math.hypot(dx, dy);
    if (l > .001) {
      const speed = this.route.length ? Math.min(l,4*dt) : 4*dt;
      const nx = this.p.x + dx/l*speed, ny = this.p.y + dy/l*speed;
      if(this.route.length){ if(!blocked(nx,ny)){this.p.x=nx;this.p.y=ny;}else{this.route=[];this.marker.setVisible(false);} } else {
      if (!blocked(nx, this.p.y)) this.p.x = nx;
      if (!blocked(this.p.x, ny)) this.p.y = ny; }
    }
    const X = sx(this.p.x,this.p.y), Y = sy(this.p.x,this.p.y);
    this.hero.setPosition(X, Y - porchLift(this.p.x,this.p.y) - (l > .1 ? Math.abs(Math.sin(time/90))*3 : 0)).setDepth(Y);
    this.tall.forEach(s => s.setAlpha(s.depth > Y && Math.abs(s.x-X) < s.displayWidth*.45 && Y > s.depth - s.displayHeight ? .45 : 1));
    this.house.setAlpha(Y < 690 && Y > 465 && Math.abs(X-768) < 168 ? .45 : 1);
    this.doorF = Phaser.Math.Clamp(this.doorF + (this.nearDoor() ? dt : -dt)*10, 0, 3); this.door.setFrame(Math.round(this.doorF));
    const low = opts.quality === 'low';
    this.ripples.forEach((r, i) => r.setVisible(!low && (opts.quality === 'high' || i%2 === 0)).setFrame(((time/200|0) + i) % 4));
    this.sway.forEach(s => s.rotation = low ? 0 : Math.sin(time/900 + s.x)*.025);
    $('use').style.opacity = this.nearDoor() ? 1 : .45;
  }
}

class Inside extends Phaser.Scene { // empty, walkable room
  constructor() { super('inside'); }
  create() {
    const W=houseLevel===2?448:320, H=houseLevel===2?352:288; this.W=W; this.H=H;
    this.add.rectangle(0, 0, W, H, 0x5c3e2c).setOrigin(0);
    this.add.tileSprite(10, 100, W-20, H-112, 'i_floor').setOrigin(0);
    this.add.tileSprite(10, 10, W-20, 92, 'i_wall').setOrigin(0);
    [0,W-12].forEach(x => this.add.tileSprite(x, 8, 12, H-16, 'i_trim').setOrigin(0));
    this.add.tileSprite(W/2, 6, W, 12, 'i_trim').setAngle(0);
    [44,W-108].forEach(x => { const w = this.add.sprite(x, 22, 'h_window', 0).setOrigin(0).setInteractive(); w.on('pointerdown', () => w.setFrame(w.frame.name ? 0 : 1)); });
    this.door = this.add.sprite(W/2, H-9, 'i_door', 0); this.doorF = 0;
    this.me = this.add.image(W/2, H-38, 'hero').setOrigin(.5,.93);
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT');
    this.input.on('pointerup', q => { if (opts.tap) this.goal = {x:q.worldX, y:q.worldY}; });
    const fit = () => this.cameras.main.setZoom(Math.min(2.5, this.scale.width/(W+20), this.scale.height/(H+22))).centerOn(W/2, H/2);
    fit(); this.scale.on('resize', fit);
    const leave = () => { if (!this.scene.isActive()) return; if (this.me.y < H-53 || Math.abs(this.me.x-W/2)>32) return; this.goal = null; this.me.setPosition(W/2, H-38); this.scene.switch('default'); };
    this.input.keyboard.on('keydown-E', leave);
    this.game.events.on('leave', leave);
  }
  update(time, ms) {
    const k = this.keys, m = this.me;
    let dx = (k.D.isDown||k.RIGHT.isDown) - (k.A.isDown||k.LEFT.isDown) || stick.x, dy = (k.S.isDown||k.DOWN.isDown) - (k.W.isDown||k.UP.isDown) || stick.y;
    if (dx || dy) this.goal = null;
    else if (this.goal && Math.hypot(this.goal.x-m.x, this.goal.y-m.y) > 4) { dx = this.goal.x-m.x; dy = this.goal.y-m.y; }
    const l = Math.max(1, Math.hypot(dx, dy)), v = 128*Math.min(ms,50)/1000;
    m.x = Phaser.Math.Clamp(m.x + dx/l*v, 22, this.W-22); m.y = Phaser.Math.Clamp(m.y + dy/l*v, 112, this.H-16);
    this.doorF = Phaser.Math.Clamp(this.doorF + ((m.y >= this.H-53 && Math.abs(m.x-this.W/2)<32) ? 1 : -1)*ms/100, 0, 3); this.door.setFrame(Math.round(this.doorF));
    $('use').style.opacity = (m.y >= this.H-53 && Math.abs(m.x-this.W/2)<32) ? 1 : .45;
  }
}

const game = new Phaser.Game({ type: Phaser.AUTO, parent: 'game', pixelArt: true, backgroundColor: '#24361f',
  fps: opts.quality === 'low' ? { limit: 30 } : {}, input: { activePointers: 3 },
  scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' }, scene: [] });
game.scene.add('default', Manor, true);
game.scene.add('inside', Inside, false);

// joystick
const moveStick = e => {
  const r = $('joy').getBoundingClientRect(), x = (e.clientX-r.left)/r.width*2-1, y = (e.clientY-r.top)/r.height*2-1, l = Math.max(1, Math.hypot(x,y));
  stick.x = Math.abs(x) > .15 ? x/l : 0; stick.y = Math.abs(y) > .15 ? y/l : 0;
  $('knob').style.transform = `translate(${x/l*35}px,${y/l*35}px)`;
};
const stopStick = () => { stick.x = stick.y = 0; $('knob').style.transform = ''; };
$('joy').onpointerdown = e => { $('joy').setPointerCapture(e.pointerId); moveStick(e); };
$('joy').onpointermove = e => { if ($('joy').hasPointerCapture(e.pointerId)) moveStick(e); };
$('joy').onpointerup = $('joy').onpointercancel = stopStick;

// menus
const open = id => { const d = $(id); d.hidden = !d.hidden; d.hidden ? game.resume() : game.pause(); };
$('houseStatus').textContent = houseLevel===1?'Level 1 — Starter Home':'Level 2 — Filipino Bungalow';
$('upgrade').disabled=houseLevel===2; $('upgrade').onclick=()=>{if(houseLevel===1 && confirm('Upgrade your home to Level 2?')){save('manor7-level',2);location.reload();}};
$('menuBtn').onclick = () => open('menu');
$('bagBtn').onclick = () => open('bag');
document.querySelectorAll('.close').forEach(b => b.onclick = () => open(b.parentElement.id));
$('quality').value = opts.quality; $('tap').checked = opts.tap;
$('quality').onchange = () => { opts.quality = $('quality').value; save('manor3-opts', opts); location.reload(); };
$('tap').onchange = () => { opts.tap = $('tap').checked; save('manor3-opts', opts); };
$('full').hidden = !document.documentElement.requestFullscreen;
$('full').onclick = () => document.documentElement.requestFullscreen();
const keep = () => { const m = game.scene.getScene('default'); if (m?.p) save('manor3-pos', m.p); stopStick(); };
document.addEventListener('visibilitychange', keep); addEventListener('pagehide', keep); setInterval(keep, 2000);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
