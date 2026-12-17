// Loads the PNG art and dresses the showcase area around the house.
const KEYS = 'grass0 grass1 grass2 grass3 grass4 grass5 dirt sand water0 water1 water2 bridge cliff fall0 fall1 fall2 coconut banana mango jackfruit bamboo rock boulder bush flower tuft log hay rail hero house interior'.split(' ');
const preloadArt = s => KEYS.forEach(k => s.load.image(k, `assets/${k}.png`));
const PROPS = [[123,129,'hay'],[132,126,'coconut'],[122,123,'coconut'],[131,121,'banana'],[132,123,'banana'],[123,126,'bush'],[124,133,'bush'],[131,134,'rock'],[132,129,'flower'],[125,129,'flower'],[133,134,'bamboo'],[133,127,'boulder'],[122,134,'mango']];
function makeTextures(scene) {
  PROPS.forEach(([x,y,k]) => scene.add.image(sx(x,y), sy(x,y)+8, k).setOrigin(.5,.93).setDepth(sy(x,y)));
  for (let x = 133; x <= 141; x += 2) [130.5, 132.5].forEach(y => scene.add.image(sx(x,y), sy(x,y), 'rail').setOrigin(.5,.7).setDepth(sy(x,y)));
}
