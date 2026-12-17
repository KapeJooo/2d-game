// World data and rules only. Shapes match make_world.py.
const SIZE = 64;
const rand = (x, y, s = 0) => { let h = (x*374761393 + y*668265263 + s*982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const riverX = y => 36 + 2.5*Math.sin(y/6) + Math.sin(y/3);
const riverDist = (x, y) => Math.abs(x - riverX(y));
const pathDist = (x, y) => Math.min(Math.abs(y - 30), y > 23 ? Math.abs(x - 24) : 9);
const cliffY = x => 9 + 1.2*Math.sin(x/5) + .6*Math.sin(x/2);
const onBridge = (x, y) => Math.abs(y - 30) < .8 && riverDist(x, y) < 3.5;
const state = { removed: {} };
function objectAt(x, y) {
  const id = x + ':' + y;
  if (state.removed[id] || riverDist(x, y) < 2 || pathDist(x, y) < 1.8 || (x > 17 && x < 31 && y > 14 && y < 30) || y < cliffY(x) + 1) return null;
  const r = rand(x, y, 1), edge = x < 4 || y > SIZE-5 || x > SIZE-5;
  let type = null;
  if (riverDist(x, y) < 3) type = r < .15 ? 'rock' : r < .4 ? 'tuft' : null;
  else if (r < (edge ? .3 : .05)) type = ['coconut','banana','mango','bamboo','jackfruit'][rand(x, y, 2)*5 | 0];
  else if (r > .985) type = 'boulder';
  else if (r > .93) type = 'bush';
  else if (r > .89) type = 'flower';
  else if (r > .84) type = 'tuft';
  else if (r > .65 && rand(x,y,17) > .25) type = 'tallgrass';
  return type && { id, type, x, y, solid: !['flower','tuft','bush','tallgrass'].includes(type) };
}
function blocked(x, y) {
  if (x < 1 || y < 1 || x > SIZE-2 || y > SIZE-2 || y < cliffY(x) + .5) return true;
  if (riverDist(x, y) < 1.9 && !onBridge(x, y)) return true;
  if (x > 18.8-extra/32 && x < 29.2+extra/32 && y > 14.5 && y < 21.7) return true;
  // Porch can be entered through the central steps, not through its sides.
  if (x > 18.65-extra/32 && x < 29.35+extra/32 && y >= 21.7 && y < 23.8 && (x < 19.05-extra/32 || x > 28.95+extra/32)) return true;
  if (x > 18.65-extra/32 && x < 29.35+extra/32 && y >= 23.8 && y < 24.05 && (x < 22.55 || x > 25.45)) return true;
  return !!objectAt(Math.round(x), Math.round(y))?.solid;
}

function porchLift(x,y) { return x>19-extra/32 && x<29+extra/32 && y>=21.7 && y<24.8 ? Math.max(0, Math.min(5,(24.8-y)*5)) : 0; }
