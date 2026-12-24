const IMAGE_FILES = {
  run1: 'assets/run1.png',
  run2: 'assets/run2.png',
  jump: 'assets/jump.png',
  duck: 'assets/duck.png',
  dead: 'assets/dead.png',
  bird0: 'assets/bird0.png',
  bird1: 'assets/bird1.png',
  bird_hit: 'assets/bird_hit.png',
  bird_wing: 'assets/bird_wing.png',
  feather: 'assets/feather.png',
  barrel: 'assets/barrel.png',
  tall: 'assets/tall.png',
  cluster: 'assets/cluster.png',
  sun: 'assets/sun.png',
  cloud1: 'assets/cloud1.png',
  cloud2: 'assets/cloud2.png',
  moon: 'assets/moon.png',
  ncloud1: 'assets/ncloud1.png',
  ncloud2: 'assets/ncloud2.png',
  far: 'assets/far.png',
  near: 'assets/near.png',
  volcano: 'assets/volcano.png',
  volcano_hot: 'assets/volcano_hot.png',
  rock: 'assets/rock.png',
  ostrich: 'assets/ostrich.png',
  chili: 'assets/chili.png',
  fire: 'assets/fire.png',
  smoke: 'assets/smoke.png',
  flash: 'assets/flash.png',
};

const IMG = {};
for (const [name, src] of Object.entries(IMAGE_FILES)) {
  IMG[name] = new Image();
  IMG[name].src = src;
}
