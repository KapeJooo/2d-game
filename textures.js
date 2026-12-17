// Original pixel art generated in code. Replace any texture with a PNG of the same key later.
function makeTextures(scene) {
  let g, seed = 1;
  const R = () => rand(seed++, 9);
  const tex = (key, w, h, draw) => { const t = scene.textures.createCanvas(key, w, h); g = t.context; draw(); t.refresh(); };
  const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x|0, y|0, w, h); };
  const poly = (p, c) => { // hard-edged scanline fill, no smoothing
    const ys = p.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
      const xs = [];
      p.forEach((a, i) => { const b = p[(i+1) % p.length]; if ((a[1] <= y+.5) !== (b[1] <= y+.5)) xs.push(a[0] + (y+.5-a[1])*(b[0]-a[0])/(b[1]-a[1])); });
      xs.sort((a, b) => a-b);
      for (let i = 0; i+1 < xs.length; i += 2) px(Math.round(xs[i]), y, Math.round(xs[i+1]) - Math.round(xs[i]), 1, c);
    }
  };
  const speck = (n, cols, w = 2, h = 1) => { for (let i = 0; i < n; i++) { const y = R()*32, half = 30 - Math.abs(y-16)*1.9; if (half > 0) px(32 + (R()*2-1)*half, y, w, h, cols[R()*cols.length|0]); } };
  const tile = (key, base, cols, extra) => tex(key, 64, 32, () => { poly([[32,0],[64,16],[32,32],[0,16]], base); speck(70, cols); extra?.(); });
  ['#6f8a3c','#69843a','#76903f'].concat(['#708b3d','#6a853b','#748e3e']).slice(0,6).forEach((c, i) => tile('grass'+i, c, ['#5d7632','#85a04a','#97a955'], () => speck(8, ['#4f692c'], 1, 3)));
  tile('dirt', '#a27c4f', ['#8a6640','#b8935f','#6f5436']);
  tile('sand', '#b49a6a', ['#96805a','#cbb484','#77704f']);
  for (let f = 0; f < 3; f++) tile('water'+f, '#3f7f7a', ['#376f70','#4a8d85'], () => { for (let i = 0; i < 4; i++) px(14 + (i*11 + f*4)%32, 8 + i*5, 9, 1, '#a9d3c4'); });
  tile('bridge', '#9a7442', [], () => { for (let i = 0; i < 32; i += 6) { poly([[i,16-i/2],[i+2,15-i/2],[i+34,31-i/2],[i+32,32-i/2]], '#5e4326'); } });
  const face = (key, base, cols) => tex(key, 64, 72, () => { poly([[0,16],[32,32],[64,16],[64,56],[32,72],[0,56]], base); for (let i = 0; i < 80; i++) { const x = R()*60|0; px(x, 18 + R()*40 + (x < 32 ? x/2 : (64-x)/2), 3, 4, cols[i%cols.length]); } });
  face('cliff', '#7d6a4e', ['#665540','#94805e','#5c7034']);
  for (let f = 0; f < 3; f++) face('fall'+f, '#6fb0ac', ['#d9f0e8','#8cc6bf','#4f928f']);
  const leaf = (x, y, dx, dy, c) => { poly([[x,y],[x+dx*.5,y+dy*.5-7],[x+dx,y+dy],[x+dx*.5,y+dy*.5+4]], '#2c4a22'); poly([[x,y],[x+dx*.5,y+dy*.5-5],[x+dx-2,y+dy],[x+dx*.5,y+dy*.5+2]], c); };
  const blob = (x, y, r, cols) => { for (let i = 0; i < r*r/3; i++) { const a = R()*6.28, d = Math.sqrt(R())*r; const by = y + Math.sin(a)*d*.7; px(x + Math.cos(a)*d, by, 5, 4, cols[by < y-r*.2 ? 2 : by > y+r*.25 ? 0 : 1]); } };
  const green = ['#2f4f24','#48702f','#6f9440'];
  const shadow = (x, y, w) => poly([[x-w,y],[x,y-w/3],[x+w,y],[x,y+w/3]], '#0000003a');
  tex('coconut', 128, 160, () => { shadow(64,150,26); for (let y = 150; y > 48; y -= 6) { const x = 58 + (150-y)*.08; px(x, y-6, 9, 6, '#8a6a45'); px(x, y-6, 9, 1, '#5d452c'); } [[-58,14],[-48,-22],[-12,-40],[34,-32],[58,0],[42,30],[-36,32]].forEach((d, i) => leaf(66,48,d[0],d[1], green[1+i%2])); blob(62,56,6,['#5d452c','#7a5a32','#a3823f']); });
  tex('banana', 96, 96, () => { shadow(48,86,22); px(45,42,7,44,'#7f9448'); [[-42,-8],[-28,-34],[6,-40],[36,-24],[42,8]].forEach(d => leaf(48,46,d[0],d[1],'#7fa63f')); blob(54,54,7,['#a8892a','#d1b13c','#ecd35c']); });
  ['mango','jackfruit'].forEach(k => tex(k, 112, 128, () => { shadow(56,116,34); px(50,72,12,44,'#6d4d30'); px(50,72,4,44,'#8d6a44'); px(42,112,28,5,'#6d4d30'); blob(56,50,44,green); blob(40,38,22,green); for (let i = 0; i < 6; i++) px(34+R()*40, 46+R()*30, k==='mango'?5:8, k==='mango'?7:11, k==='mango'?'#e0a82e':'#a8a640'); }));
  tex('bamboo', 80, 128, () => { shadow(40,118,26); for (let i = 0; i < 7; i++) { const x = 16+i*8, top = 14+R()*30; px(x,top,4,118-top,'#8f9a46'); px(x,top,1,118-top,'#c2c46c'); for (let y = top; y < 116; y += 14) px(x-1,y,6,2,'#5c6a2c'); leaf(x,top+8,i%2?20:-20,-6,'#6f9440'); leaf(x,top+28,i%2?-16:16,4,'#48702f'); } });
  const stone = ['#5f625a','#81857a','#a7a996'];
  tex('rock', 32, 24, () => { shadow(16,18,13); blob(16,13,10,stone); });
  tex('boulder', 80, 64, () => { shadow(40,50,36); blob(40,34,28,stone); blob(30,20,10,['#48702f','#5d7f34','#7f9c45']); });
  tex('bush', 48, 40, () => { shadow(24,32,20); blob(24,22,18,green); });
  tex('flower', 32, 24, () => { for (let i = 0; i < 6; i++) { const x = 4+R()*22, y = 6+R()*12; px(x+1,y+2,1,6,'#48702f'); px(x,y,4,3,['#e5665a','#f1d15a','#e8e0ee'][i%3]); } });
  tex('tuft', 32, 20, () => { for (let i = 0; i < 16; i++) { const h = 5+R()*11; px(6+R()*20, 19-h, 1, h, green[1+i%2]); } });
  tex('log', 48, 24, () => { shadow(24,18,20); poly([[4,10],[10,6],[44,16],[38,22]], '#7a5636'); poly([[4,10],[10,6],[44,16],[40,17]], '#9c764a'); });
  tex('house', 288, 300, () => {
    const P = (i, j, h = 0) => [(i-j)*32 + 128, (i+j)*16 + 150 - h];
    poly([P(0,4),P(5,4),P(5,0),P(4,0),P(0,3)], '#0000004a');
    [[0,4],[1.7,4],[3.4,4],[5,4],[5,2],[5,0]].forEach(([i,j]) => { const [x,y] = P(i,j,28); px(x-3,y,7,28,'#5b3f26'); px(x-3,y,2,28,'#8a6540'); });
    const wall = (a, b, c) => { poly([a(0,28),b(0,28),b(0,96),a(0,96)], c); for (let k = 0; k < 1; k += .045) for (let h = 30; h < 94; h += 6) { const A = a(0,h), B = b(0,h); px(A[0]+(B[0]-A[0])*k, A[1]+(B[1]-A[1])*k + (h%12?2:0), 5, 2, '#0000002a'); } };
    const p = (i, j) => (_, h) => P(i, j, h);
    wall(p(0,4), p(5,4), '#c19a5e'); wall(p(5,4), p(5,0), '#9c7a48');
    const quad = (i0, i1, h0, h1, c) => poly([P(i0,4,h0),P(i1,4,h0),P(i1,4,h1),P(i0,4,h1)], c);
    quad(2.7,3.7,28,82,'#4a321f'); quad(2.8,3.6,28,78,'#7c5532');
    [.6,1.6].forEach(i => { quad(i,i+.7,52,80,'#4a321f'); quad(i+.08,i+.62,55,77,'#2c2b22'); quad(i+.32,i+.38,55,77,'#8a6540'); });
    quad(0,5,24,30,'#6b4a2b');
    for (let s = 0; s < 4; s++) poly([P(2.6,4+s*.22,28-s*7),P(3.8,4+s*.22,28-s*7),P(3.8,4.22+s*.22,28-s*7),P(2.6,4.22+s*.22,28-s*7)], s%2?'#8a6540':'#a47c4c');
    const top = (i) => P(i, 2, 148), eave = [P(-.5,4.6,86), P(5.5,4.6,86), P(5.5,-.6,86)];
    poly([eave[0], eave[1], top(3.8), top(1.2)], '#a98a48'); poly([eave[1], eave[2], top(3.8)], '#846a36');
    for (let k = 0; k < 520; k++) { const u = R(), v = R(), a = eave[0], b = eave[1], c = top(3.8), d = top(1.2); const x1 = a[0]+(b[0]-a[0])*u, y1 = a[1]+(b[1]-a[1])*u, x2 = d[0]+(c[0]-d[0])*u, y2 = d[1]+(c[1]-d[1])*u; px(x1+(x2-x1)*v, y1+(y2-y1)*v, 2, 6, ['#c9a95e','#8c7038','#d9bd74'][k%3]); }
    const r = top(1.2); px(r[0], r[1]-3, 2, 4, '#6b4a2b'); poly([top(1.2), top(3.8), [top(3.8)[0],top(3.8)[1]+6], [r[0],r[1]+6]], '#6b5228');
  });
  tex('hero', 24, 44, () => { shadow(12,40,10); px(7,30,4,11,'#4a3b52'); px(13,30,4,11,'#4a3b52'); px(5,17,14,15,'#3d2a20'); px(6,18,12,13,'#c4574a'); px(2,19,3,10,'#c98f66'); px(19,19,3,10,'#c98f66'); px(5,4,14,14,'#3d2a20'); px(7,8,10,9,'#d9a47a'); px(9,11,2,3,'#2a1a14'); px(14,11,2,3,'#2a1a14'); });
}
