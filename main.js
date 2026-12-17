const sx = (x, y) => (x-y)*32, sy = (x, y) => (x+y)*16, C = 12, LIFT = 40;
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };

class Manor extends Phaser.Scene {
  create() {
    makeTextures(this);
    this.chunks = new Map(); this.p = load('manor-pos') || {x:128, y:131}; this.goal = null; this.tick = 0;
    this.add.image(sx(125,124)-128, sy(125,124)-166, 'house').setOrigin(0).setDepth(sy(125,128));
    this.hero = this.add.image(0, 0, 'hero').setOrigin(.5, .93);
    this.cameras.main.startFollow(this.hero, true, .12, .12).setZoom(1.25);
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT');
    this.input.keyboard.on('keydown-E', () => this.use());
    document.getElementById('use').onclick = () => this.scene.isActive() ? this.use() : this.game.events.emit('leave');
    const zoom = d => this.cameras.main.setZoom(Phaser.Math.Clamp(this.cameras.main.zoom + d, .75, 2.5));
    document.getElementById('in').onclick = () => zoom(.25);
    document.getElementById('out').onclick = () => zoom(-.25);
    this.input.on('wheel', (a, b, c, dy) => zoom(dy > 0 ? -.25 : .25));
    this.input.on('pointerdown', q => { const a = q.worldX/32, b = q.worldY/16; this.goal = {x:(a+b)/2, y:(b-a)/2}; });
    this.bugs = Array.from({length:6}, (_, i) => this.add.rectangle(0, 0, 4, 3, i%2 ? 0xf1d15a : 0xf4f0ff).setDepth(1e6));
    this.clouds = [0,1,2].map(() => this.add.ellipse(0, 0, 420, 190, 0x102010, .1).setDepth(9e5));
  }
  use() { if (Math.hypot(this.p.x-128, this.p.y-128.5) < 2) { this.goal = null; this.scene.switch('inside'); } }
  build(cx, cy) {
    const list = [];
    for (let x = cx*C; x < (cx+1)*C; x++) for (let y = cy*C; y < (cy+1)*C; y++) {
      if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) continue;
      const up = high(x, y) ? LIFT : 0, X = sx(x,y), Y = sy(x,y) - up, t = terrain(x, y);
      const ground = this.add.image(X, Y, t === 'water' ? 'water0' : t).setDepth(-1e6 + sy(x,y));
      if (t === 'water') ground.water = true;
      list.push(ground);
      if (up && !high(x, y+1)) {
        const f = this.add.image(X, Y-16, t === 'water' ? 'fall0' : 'cliff').setOrigin(.5, 0).setDepth(t === 'water' ? -5e5 : sy(x,y));
        f.fall = t === 'water'; list.push(f);
      }
      const o = objectAt(x, y);
      if (o) {
        const s = this.add.image(X, Y+8, o.type).setOrigin(.5, .92).setDepth(Y+up).setScale(.85 + rand(x,y,8)*.3).setFlipX(rand(x,y,6) < .5);
        s.sway = ['coconut','bamboo','banana','tuft'].includes(o.type); list.push(s);
      }
    }
    return list;
  }
  stream() {
    const v = this.cameras.main.worldView, keep = new Set(), pcx = this.p.x/C|0, pcy = this.p.y/C|0;
    for (let cx = pcx-5; cx <= pcx+5; cx++) for (let cy = pcy-5; cy <= pcy+5; cy++) {
      const X = sx((cx+.5)*C, (cy+.5)*C), Y = sy((cx+.5)*C, (cy+.5)*C);
      if (Math.abs(X - (v.centerX || sx(this.p.x,this.p.y))) > (v.width || innerWidth)/2 + C*40 || Math.abs(Y - (v.centerY || sy(this.p.x,this.p.y))) > (v.height || innerHeight)/2 + C*24) continue;
      const k = cx + ',' + cy; keep.add(k);
      if (!this.chunks.has(k)) this.chunks.set(k, this.build(cx, cy));
    }
    this.chunks.forEach((list, k) => { if (!keep.has(k)) { list.forEach(s => s.destroy()); this.chunks.delete(k); } });
  }
  update(time, ms) {
    const dt = Math.min(ms, 50)/1000, k = this.keys;
    const ix = (k.D.isDown||k.RIGHT.isDown) - (k.A.isDown||k.LEFT.isDown), iy = (k.S.isDown||k.DOWN.isDown) - (k.W.isDown||k.UP.isDown);
    let dx = 0, dy = 0;
    if (ix || iy) { this.goal = null; dx = ix + 2*iy; dy = 2*iy - ix; }
    else if (this.goal) { dx = this.goal.x - this.p.x; dy = this.goal.y - this.p.y; if (Math.hypot(dx, dy) < .15) this.goal = null; }
    const l = Math.hypot(dx, dy);
    if (l > .1) {
      const nx = this.p.x + dx/l*4*dt, ny = this.p.y + dy/l*4*dt;
      if (!blocked(nx, this.p.y)) this.p.x = nx;
      if (!blocked(this.p.x, ny)) this.p.y = ny;
    }
    const X = sx(this.p.x, this.p.y), Y = sy(this.p.x, this.p.y);
    this.hero.setPosition(X, Y - (l > .1 ? Math.abs(Math.sin(time/90))*3 : 0)).setDepth(Y);
    this.stream();
    const frame = (time/220|0) % 3;
    this.chunks.forEach(list => list.forEach(s => {
      if (s.water) s.setTexture('water'+frame);
      else if (s.fall) s.setTexture('fall'+frame);
      else if (s.sway) s.rotation = Math.sin(time/900 + s.x)*.025;
    }));
    this.bugs.forEach((b, i) => b.setPosition(X + Math.sin(time/(900+i*130) + i)*180, Y - 40 + Math.cos(time/700 + i*2)*90).setScale(1, Math.sin(time/60+i) > 0 ? 1 : .4));
    this.clouds.forEach((c, i) => c.setPosition(X - 900 + (time/40 + i*700) % 1800, Y + (i-1)*260));
    if ((this.tick += dt) > 2) { save('manor-pos', this.p); this.tick = 0; }
  }
}

class Inside extends Phaser.Scene { // empty on purpose: furniture comes later
  constructor() { super('inside'); }
  create() {
    const g = this.add.graphics(), P = (i, j, h = 0) => new Phaser.Math.Vector2((i-j)*32, (i+j)*16 - h);
    const q = (pts, c) => g.fillStyle(c).fillPoints(pts, true);
    q([P(0,0),P(6,0),P(6,0,110),P(0,0,110)], 0xb8925a); q([P(0,0),P(0,6),P(0,6,110),P(0,0,110)], 0x99764a);
    for (let i = 0; i < 6; i += .25) g.lineStyle(1, 0x6b4a2b, .5).lineBetween(P(i,0).x, P(i,0).y, P(i,0,110).x, P(i,0,110).y).lineBetween(P(0,i).x, P(0,i).y, P(0,i,110).x, P(0,i,110).y);
    for (let i = 0; i < 6; i += .5) q([P(i,0),P(i+.47,0),P(i+.47,6),P(i,6)], (i*2)%2 ? 0x8e6a40 : 0x9b7648);
    q([P(2,0,40),P(3.6,0,40),P(3.6,0,85),P(2,0,85)], 0x9fd0d6); q([P(0,2,40),P(0,3.6,40),P(0,3.6,85),P(0,2,85)], 0x8bbfc8);
    q([P(4.4,6),P(5.6,6),P(5.6,6.3),P(4.4,6.3)], 0x4a321f);
    this.add.text(0, 230, 'Your empty home. Press E to go outside.', {font:'14px monospace', color:'#f3e6c4'}).setOrigin(.5);
    this.cameras.main.centerOn(0, 60);
    const leave = () => this.scene.switch('default');
    this.input.keyboard.on('keydown-E', leave);
    this.game.events.on('leave', leave);
  }
}

const game = new Phaser.Game({ type: Phaser.AUTO, pixelArt: true, backgroundColor: '#1d2a1c',
  scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' }, scene: [] });
game.scene.add('default', Manor, true);
game.scene.add('inside', Inside, false);
