// World data and rules only (no rendering), so saves and multiplayer can reuse it.
const SIZE = 256;
const rand = (x, y, s = 0) => { let h = (x*374761393 + y*668265263 + s*982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const riverX = y => 135 + Math.round(9*Math.sin(y/19) + 4*Math.sin(y/7));
const cliffY = x => 98 + Math.round(4*Math.sin(x/11) + 2*Math.sin(x/4));
const state = { removed: {} }; // ids of chopped or cleared objects
const terrain = (x, y) => {
  const d = Math.abs(x - riverX(y));
  if ((y === 131 || y === 132) && d <= 4) return 'bridge';
  if (d <= 2) return 'water';
  if (d <= 3) return 'sand';
  if ((y === 131 || y === 132) || (x === 128 && y > 128)) return 'dirt';
  return 'grass' + (rand(x >> 2, y >> 2, 3)*3 + rand(x, y, 4) | 0);
};
const high = (x, y) => y < cliffY(x);
const inHouse = (x, y) => x >= 125 && x < 130 && y >= 124 && y < 128;
function objectAt(x, y) {
  const t = terrain(x, y), id = x + ':' + y;
  if (state.removed[id] || t === 'water' || t === 'bridge' || t === 'dirt' || (x > 122 && x < 134 && y > 121 && y < 134)) return null;
  const r = rand(x, y, 1), edge = Math.min(x, y, SIZE-1-x, SIZE-1-y) < 9;
  const woods = rand(x >> 4, y >> 4, 7) > .55;
  let type = null;
  if (t === 'sand') type = r < .2 ? 'rock' : r < .4 ? 'tuft' : null;
  else if (r < (edge ? .5 : woods ? .13 : .025)) type = ['coconut','banana','mango','bamboo','jackfruit'][rand(x, y, 2)*5 | 0];
  else if (r > .985) type = 'boulder';
  else if (r > .96) type = rand(x, y, 5) < .5 ? 'rock' : 'log';
  else if (r > .90) type = 'bush';
  else if (r > .84) type = 'flower';
  else if (r > .68) type = 'tuft';
  return type && { id, type, x, y, solid: !['flower','tuft'].includes(type) };
}
function blocked(x, y) {
  const tx = Math.round(x), ty = Math.round(y), t = terrain(tx, ty);
  if (typeof PROPS !== "undefined" && PROPS.some(([a,b,k]) => k !== "flower" && Math.hypot(a-x, b-y) < .6)) return true;
  return tx < 1 || ty < 1 || tx > SIZE-2 || ty > SIZE-2 || t === 'water' || high(tx, ty) || inHouse(tx, ty) || !!objectAt(tx, ty)?.solid;
}
