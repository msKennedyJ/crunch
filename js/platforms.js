export function createPlatforms(scene) {
  const group = scene.physics.add.staticGroup();
  const add = (x, y, width = 150, checkpoint = false) => {
    const graphic = scene.add.graphics();
    graphic.fillStyle(0x287b50); graphic.fillRect(0, 8, width, 18);
    graphic.fillStyle(0x55c76c); graphic.fillRect(0, 0, width, 12);
    graphic.fillStyle(0x9be47c); graphic.fillRect(0, 0, width, 4);
    graphic.fillStyle(0x1c573f); graphic.fillRect(8, 18, 8, 5);
    graphic.generateTexture('platform-' + width + '-' + y, width, 26);
    graphic.destroy();
    const p = group.create(x, y, 'platform-' + width + '-' + y);
    p.setOrigin(0.5, 0.5);
    p.refreshBody();
    p.isCheckpoint = checkpoint;
    p.reached = false;
    return p;
  };
  // A wide starting floor and a zig-zagging climb towards the summit.
  add(480, 2970, 960);
  const layout = [
    [480, 2840, 180], [260, 2700, 145], [650, 2560, 145],
    [420, 2420, 155], [180, 2280, 130], [540, 2140, 155],
    [790, 2000, 130], [570, 1860, 160], [300, 1720, 145],
    [110, 1580, 125], [390, 1440, 155], [700, 1300, 145],
    [500, 1160, 155], [230, 1020, 135], [520, 880, 155],
    [790, 740, 135], [590, 600, 155], [330, 460, 145],
    [540, 320, 175], [760, 180, 145], [480, 60, 220]
  ];
  layout.forEach((item, i) => add(item[0], item[1], item[2], i === 9 || i === 17));
  return group;
}
