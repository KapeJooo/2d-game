// Restyle toward the reference: warm ground, dark outlines, steep-roofed kubo, fuller palms.
const baseTextures = makeTextures;
const PROPS = [[123,129,'hay'],[131,124,'hay'],[132,126,'coconut'],[122,123,'coconut'],[131,122,'coconut']];
makeTextures = function (scene) {
  baseTextures(scene);
  let g, seed = 500;
  const R = () => rand(seed++, 11), INK = '#2e1c18';
  const tex = (key, w, h, draw) => { scene.textures.remove(key); const t = scene.textures.createCanvas(key, w, h); g = t.context; draw(); t.refresh(); };
  const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x|0, y|0, w, h); };
  const line = (a, b, c, w = 1) => { const n = Math.ceil(Math.hypot(b[0]-a[0], b[1]-a[1])); for (let i = 0; i <= n; i++) px(a[0]+(b[0]-a[0])*i/n, a[1]+(b[1]-a[1])*i/n, w, w, c); };
  const poly = (p, c, edge = true) => {
    const ys = p.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
      const xs = [];
      p.forEach((a, i) => { const b = p[(i+1)%p.length]; if ((a[1] <= y+.5) !== (b[1] <= y+.5)) xs.push(a[0]+(y+.5-a[1])*(b[0]-a[0])/(b[1]-a[1])); });
      xs.sort((a, b) => a-b);
      for (let i = 0; i+1 < xs.length; i += 2) px(Math.round(xs[i]), y, Math.round(xs[i+1])-Math.round(xs[i]), 1, c);
    }
    if (edge) p.forEach((a, i) => line(a, p[(i+1)%p.length], INK));
  };
  const mix = (a, b, t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];

  // ground: sun-warmed soil and olive grass
  const ground = (key, base, cols, n) => tex(key, 64, 32, () => { poly([[32,0],[64,16],[32,32],[0,16]], base, false); for (let i = 0; i < n; i++) { const y = R()*30, half = 28-Math.abs(y-16)*1.8; if (half > 0) px(32+(R()*2-1)*half, y, 2, 1, cols[i%cols.length]); } });
  ['#a29a4c','#9b9548','#a8a052','#9f984a','#a59d4f','#989246'].forEach((c, i) => ground('grass'+i, c, ['#85833c','#bdb261','#8f8f40'], 60));
  ground('dirt', '#d9a860', ['#c4924e','#e8bd75','#a97d45'], 55);

  tex('house', 288, 300, () => {
    const P = (i, j, h = 0) => [(i-j)*32+128, (i+j)*16+150-h];
    poly([P(-.3,4.5),P(5.5,4.5),P(5.5,-.3),P(4,0),P(0,3)], '#2e1c1855', false);
    const post = (i, j, h) => { const [x,y] = P(i,j,h); px(x-4,y,9,h,INK); px(x-3,y,7,h,'#8b5a35'); px(x-3,y,2,h,'#b9804a'); };
    [[0,4],[1.6,4],[3.3,4],[5,4],[5,2],[5,0]].forEach(([i,j]) => post(i,j,48));
    const wall = (a, b, base, weave) => {
      const at = (u, h) => { const q = mix(a, b, u); return [q[0], q[1]-h]; };
      poly([at(0,48),at(1,48),at(1,118),at(0,118)], base);
      for (let u = .02; u < .99; u += .025) for (let h = 56; h < 114; h += 4) { const q = at(u,h); px(q[0], q[1], 2, 2, ((u*40|0)+(h>>2))%2 ? weave : '#f0cd8a55'); }
      [0,.33,.66,1].forEach(u => line(at(u,48), at(u,118), '#6b3f27', 3));
      [48,56,112].forEach(h => line(at(0,h), at(1,h), '#6b3f27', 3));
      return at;
    };
    const win = (at, u0, u1) => {
      poly([at(u0,68),at(u1,68),at(u1,100),at(u0,100)], '#3a2420');
      for (let u = u0+.04; u < u1; u += .045) line(at(u,69), at(u,82), '#b9804a', 2);
      line(at(u0,82), at(u1,82), '#b9804a', 2);
      const A = at(u0,100), B = at(u1,100);
      poly([A, B, [B[0]-6,B[1]+9], [A[0]-6,A[1]+9]], '#a8713f');
    };
    const front = wall(P(0,4), P(5,4), '#d6a866', '#a87944'), side = wall(P(5,4), P(5,0), '#b4874f', '#84592f');
    win(front,.08,.27); win(front,.74,.94); win(side,.12,.42); win(side,.56,.86);
    poly([front(.45,48),front(.63,48),front(.63,104),front(.45,104)], '#7a4a2a'); line(front(.54,50), front(.54,102), INK);
    poly([P(0,4,48),P(5,4,48),P(5,4,42),P(0,4,42)], '#8b5a35'); poly([P(5,4,48),P(5,0,48),P(5,0,42),P(5,4,42)], '#6b3f27');
    const t0 = P(2.25,4,46), t1 = P(3.25,4,46), b0 = P(2.25,5.3,0), b1 = P(3.25,5.3,0);
    line(t0,b0,INK,5); line(t1,b1,INK,5); line(t0,b0,'#c08a50',3); line(t1,b1,'#c08a50',3);
    for (let s = .1; s < 1; s += .15) line(mix(t0,b0,s), mix(t1,b1,s), '#8b5a35', 3);
    // steep four-sided roof
    const apex = P(2.5,2,212), L = P(-.7,4.7,104), F = P(5.7,4.7,104), Rr = P(5.7,-.7,104);
    const face = (a, b, c, rib, hi) => {
      poly([a,b,apex], c);
      for (let u = .04; u < 1; u += .055) line(mix(a,b,u), apex, rib, 2);
      for (let v = .14; v < 1; v += .14) line(mix(a,apex,v), mix(b,apex,v), hi);
      for (let u = 0; u < 1; u += .02) { const q = mix(a,b,u); px(q[0], q[1], 3, 3+R()*6, rib); }
      line(a,b,INK,2); line(a,apex,INK,2); line(b,apex,INK,2);
    };
    face(L, F, '#8a5236', '#6c3c2a', '#ac7048'); face(F, Rr, '#6e3f2c', '#53291f', '#8a5236');
    px(apex[0]-3, apex[1]-6, 7, 9, INK); px(apex[0]-2, apex[1]-5, 5, 7, '#c08a50');
  });

  tex('coconut', 160, 192, () => {
    poly([[52,180],[80,168],[112,180],[80,192]], '#2e1c1844', false);
    for (let k = 0; k < 20; k++) { const y = 176-k*6, x = 70 + Math.sin(k/19*1.5)*16; poly([[x,y],[x+13,y],[x+12,y-7],[x+1,y-7]], k%2 ? '#b98a55' : '#a67a4a'); }
    const top = [92,60];
    [[-74,16],[-66,-30],[-22,-52],[34,-46],[64,-8],[52,40],[-44,44]].forEach(([dx,dy], n) => {
      const mid = [top[0]+dx*.55, top[1]+dy*.55-18], end = [top[0]+dx, top[1]+dy];
      for (let u = 0; u <= 1; u += .07) { const q = mix(mix(top,mid,u), mix(mid,end,u), u), len = 20*(1-u)+6; line(q, [q[0]-len*.45, q[1]+len], n%2 ? '#4f7a2c' : '#3d6428', 3); line(q, [q[0]+len*.55, q[1]+len*.8], n%2 ? '#86a83c' : '#6c9434', 3); line(q, mix(q,end,.12), '#c3c95a', 2); }
    });
    [[82,62],[94,66],[89,54]].forEach(([x,y]) => poly([[x,y+4],[x+5,y],[x+11,y+5],[x+6,y+12]], '#b58a35'));
  });

  tex('hay', 80, 72, () => {
    poly([[6,58],[40,44],[76,58],[40,72]], '#2e1c1844', false);
    poly([[8,56],[18,26],[38,6],[62,28],[72,56],[58,65],[24,65]], '#e0ab45');
    for (let i = 0; i < 240; i++) { const y = 12+R()*50, half = Math.min(30, y*.75); px(40+(R()*2-1)*half, y, 1, 4, ['#f4cc68','#b9822f','#d49a3a'][i%3]); }
  });

  // one dark outline around every prop, like the reference
  ['banana','mango','jackfruit','bamboo','rock','boulder','bush','log','hero','hay','coconut'].forEach(key => {
    const t = scene.textures.get(key), cv = t.getSourceImage(), c = t.context, { width:w, height:h } = cv;
    const img = c.getImageData(0,0,w,h), a = img.data.slice(), solid = i => a[i*4+3] > 200;
    for (let i = 0; i < w*h; i++) if (!solid(i) && ((i%w && solid(i-1)) || (i%w < w-1 && solid(i+1)) || (i >= w && solid(i-w)) || (i < w*(h-1) && solid(i+w)))) img.data.set([46,28,24,255], i*4);
    c.putImageData(img,0,0); t.refresh();
  });

  PROPS.forEach(([x,y,key]) => scene.add.image(sx(x,y), sy(x,y)+8, key).setOrigin(.5,.93).setDepth(sy(x,y)));
};
const baseBlocked = blocked;
blocked = (x, y) => baseBlocked(x, y) || PROPS.some(([a,b]) => Math.hypot(a-x, b-y) < .6);
