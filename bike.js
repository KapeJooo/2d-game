// Bicycle: state uses driver/passenger ids so a second human can take either seat later.
const COLORS = [0xc0392b, 0x2e7d6b, 0x2f5fa8, 0xe0a82e, 0x6b4a8a, 0x3a3a40];
const bike = load('manor-bike') || { x:126, y:131, dir:0, color:0, driver:null, passenger:null };
const basePreload = Manor.prototype.preload, baseCreate = Manor.prototype.create, baseUpdate = Manor.prototype.update, baseUse = Manor.prototype.use;
Manor.prototype.preload = function () {
  basePreload.call(this);
  ['bike_base','bike_paint','bike_riders'].forEach(k => this.load.spritesheet(k, `assets/${k}.png`, {frameWidth:96, frameHeight:96}));
};
Manor.prototype.create = function () {
  baseCreate.call(this);
  this.mate = { ...(load('manor-mate') || {x:this.p.x-1, y:this.p.y}) };
  this.friend = this.add.image(0, 0, 'hero').setOrigin(.5,.93).setTint(0x9fd8b8);
  this.bikeParts = ['bike_base','bike_paint','bike_riders'].map(k => this.add.sprite(0, 0, k, 0).setOrigin(.5, 78/96));
  this.spin = 0; this.turn = 0; this.busy = false;
  this.input.keyboard.on('keydown-B', () => this.ride());
  this.input.keyboard.on('keydown-C', () => this.paint());
  document.getElementById('bike').onclick = () => this.ride();
  document.getElementById('paint').onclick = () => this.paint();
};
Manor.prototype.paint = function () { bike.color = (bike.color+1) % COLORS.length; save('manor-bike', bike); };
Manor.prototype.use = function () { if (!bike.driver) baseUse.call(this); };
Manor.prototype.ride = function () {
  if (this.busy || !this.scene.isActive()) return;
  const off = !!bike.driver;
  if (!off && Math.hypot(this.p.x-bike.x, this.p.y-bike.y) > 1.6) return;
  let spot = null;
  if (off) {
    spot = [[0,1],[0,-1],[1,0],[-1,0]].map(([a,b]) => ({x:bike.x+a, y:bike.y+b})).find(q => !blocked(q.x, q.y));
    if (!spot) return;
  }
  this.busy = true; this.goal = null;
  const who = off ? this.hero : this.friend;
  // hop on or off
  this.tweens.add({ targets:[this.hero, who], scaleY:.8, alpha:.3, duration:160, yoyo:true, onYoyo: () => {
    if (off) { Object.assign(this.p, spot); this.mate = {x:bike.x, y:bike.y}; bike.driver = bike.passenger = null; }
    else {
      bike.driver = 'player'; bike.passenger = Math.hypot(this.mate.x-this.p.x, this.mate.y-this.p.y) < 4 ? 'partner' : null;
      this.p.x = bike.x; this.p.y = bike.y;
    }
    save('manor-bike', bike); save('manor-pos', this.p); save('manor-mate', this.mate);
  }, onComplete: () => this.busy = false });
};
Manor.prototype.update = function (time, ms) {
  const bx = this.p.x, by = this.p.y;
  if (!this.busy) baseUpdate.call(this, time, ms);
  const dx = this.p.x-bx, dy = this.p.y-by, moving = !this.busy && Math.hypot(dx,dy) > .001;
  if (bike.driver) {
    if (moving) {
      if (!blocked(this.p.x+dx*.75, this.p.y)) this.p.x += dx*.75; // faster than walking
      if (!blocked(this.p.x, this.p.y+dy*.75)) this.p.y += dy*.75;
      this.spin += ms/90;
      const want = (Math.round(Math.atan2((dx+dy)*16, (dx-dy)*32) / (Math.PI/4)) + 8) % 8;
      if (want !== bike.dir && (this.turn += ms) > 60) { bike.dir = (bike.dir + (((want-bike.dir+8)%8) <= 4 ? 1 : 7)) % 8; this.turn = 0; }
      bike.x = this.p.x; bike.y = this.p.y;
    }
    if (bike.passenger) this.mate = {x:this.p.x, y:this.p.y};
  }
  if (!bike.passenger) { // partner follows on foot
    const gx = this.p.x-this.mate.x, gy = this.p.y-this.mate.y, l = Math.hypot(gx,gy), step = 3.6*Math.min(ms,50)/1000;
    if (l > 1.3) {
      if (!blocked(this.mate.x+gx/l*step, this.mate.y)) this.mate.x += gx/l*step;
      if (!blocked(this.mate.x, this.mate.y+gy/l*step)) this.mate.y += gy/l*step;
    }
  }
  const X = sx(bike.x, bike.y), Y = sy(bike.x, bike.y);
  const row = (bike.driver ? (bike.passenger ? 2 : 1) : 0)*8 + bike.dir, fr = row*4 + (this.spin|0)%4;
  this.bikeParts.forEach((s, i) => s.setFrame(fr).setPosition(X, Y).setDepth(Y + i*.01));
  this.bikeParts[1].setTint(COLORS[bike.color]);
  this.hero.setVisible(!bike.driver);
  const mx = sx(this.mate.x, this.mate.y), my = sy(this.mate.x, this.mate.y);
  this.friend.setVisible(!bike.passenger).setPosition(mx, my).setDepth(my);
  if ((this.keep = (this.keep || 0) + ms) > 1000) { save('manor-bike', bike); save('manor-mate', this.mate); save('manor-pos', this.p); this.keep = 0; }
};
