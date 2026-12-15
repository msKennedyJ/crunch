
export function createPlatforms(scene) {
  const group = scene.physics.add.staticGroup();

  const add = (
    x,
    y,
    width = 150,
    checkpoint = false,
    startingFloor = false
  ) => {
    const textureKey = `platform-${width}-${y}`;

    // Only generate the texture if it doesn't already exist.
    if (!scene.textures.exists(textureKey)) {
      const height = 30;
      const graphic = scene.add.graphics();

      // Main earth platform
      graphic.fillStyle(0x287b50);
      graphic.fillRect(0, 9, width, 21);

      // Grass surface
      graphic.fillStyle(startingFloor ? 0x3cae60 : 0x55c76c);
      graphic.fillRect(0, 2, width, 11);

      // Bright grass highlight
      graphic.fillStyle(0x9be47c);
      graphic.fillRect(0, 2, width, 4);

      // Small decorative grass details
      graphic.fillStyle(0xc2f28c);

      for (let i = 12; i < width - 8; i += 35) {
        graphic.fillRect(i, 0, 5, 3);
      }

      // Soil details
      graphic.fillStyle(0x1c573f);
      graphic.fillRect(8, 19, 8, 6);
      graphic.fillRect(width - 20, 20, 8, 5);

      graphic.generateTexture(textureKey, width, height);
      graphic.destroy();
    }

    const platform = group.create(x, y, textureKey);

    platform.setOrigin(0.5, 0.5);
    platform.refreshBody();

    platform.isCheckpoint = checkpoint;
    platform.reached = false;
    platform.isStartingFloor = startingFloor;

    return platform;
  };

  // STARTING FLOOR
  // Raised slightly so the player starts comfortably above it.
  const floor = add(480, 2900, 960, false, true);
  floor.setDepth(5);

  // CLIMBING PLATFORMS
  const layout = [
    [480, 2840, 180],
    [260, 2700, 145],
    [650, 2560, 145],
    [420, 2420, 155],
    [180, 2280, 130],
    [540, 2140, 155],
    [790, 2000, 130],
    [570, 1860, 160],
    [300, 1720, 145],
    [110, 1580, 125],
    [390, 1440, 155],
    [700, 1300, 145],
    [500, 1160, 155],
    [230, 1020, 135],
    [520, 880, 155],
    [790, 740, 135],
    [590, 600, 155],
    [330, 460, 145],
    [540, 320, 175],
    [760, 180, 145],
    [480, 60, 220]
  ];

  layout.forEach((item, i) => {
    add(
      item[0],
      item[1],
      item[2],
      i === 9 || i === 17
    );
  });

  return group;
}
