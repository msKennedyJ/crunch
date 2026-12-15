export function createPlatforms(scene) {
  const group = scene.physics.add.staticGroup();

  // Create a detailed pixel-art platform texture.
  // isGround = true keeps a full-width base strip; false shapes floating turf islands.
  function createPlatformTexture(width, isGround = false) {
    const key = `grass-platform-${width}-${isGround ? 'ground' : 'isle'}`;

    if (scene.textures.exists(key)) return key;

    const height = 46;
    const texture = scene.textures.createCanvas(key, width, height);
    const ctx = texture.getContext();

    ctx.imageSmoothingEnabled = false;

    const outline = '#181425';
    const soilDark = '#4a2e22';
    const soilMid = '#7a4b2a';
    const soilLight = '#a86c3c';
    const soilHi = '#cf9257';
    const grassShadow = '#235c38';
    const grassMid = '#368c44';
    const grassBright = '#66cf57';
    const grassSun = '#a9f06e';
    const rootColor = '#b57947';

    // Stepped island inset for floating platforms so edges feel organic, not boxy
    const inset = isGround ? 0 : Math.min(6, Math.floor(width * 0.05));
    const bodyX = inset;
    const bodyW = Math.max(16, width - inset * 2);

    // 1. Dark ink outline around soil & grass body
    ctx.fillStyle = outline;
    ctx.fillRect(bodyX, 6, bodyW, 34);
    if (!isGround && bodyW > 48) {
      // Taper bottom underside slightly on floating platforms
      ctx.fillRect(bodyX + 4, 40, bodyW - 8, 3);
    }

    // 2. Soil base + warm highlights
    ctx.fillStyle = soilMid;
    ctx.fillRect(bodyX + 1, 13, bodyW - 2, 26);

    ctx.fillStyle = soilDark;
    ctx.fillRect(bodyX + 1, 33, bodyW - 2, 6);
    if (!isGround && bodyW > 48) {
      ctx.fillRect(bodyX + 5, 39, bodyW - 10, 3);
    }

    // Upper soil highlight band
    ctx.fillStyle = soilLight;
    ctx.fillRect(bodyX + 3, 15, bodyW - 6, 4);

    // Pebble & earth specks
    for (let x = bodyX + 8; x < bodyX + bodyW - 10; x += 21) {
      const py = 20 + (x % 3) * 4;
      ctx.fillStyle = soilDark;
      ctx.fillRect(x, py, 5, 3);

      ctx.fillStyle = soilHi;
      ctx.fillRect(x + 8, py + 4, 3, 2);
    }

    // Small pixel stones embedded in soil
    const stoneRatios = [0.2, 0.52, 0.8];
    stoneRatios.forEach((ratio, idx) => {
      const sx = Math.round(bodyX + bodyW * ratio);
      const sy = idx === 1 ? 18 : 26;
      if (sx > bodyX + 6 && sx < bodyX + bodyW - 14) {
        ctx.fillStyle = outline;
        ctx.fillRect(sx - 1, sy - 1, 10, 7);
        ctx.fillStyle = '#7c7568';
        ctx.fillRect(sx, sy, 8, 5);
        ctx.fillStyle = '#b5ad98';
        ctx.fillRect(sx + 1, sy, 5, 2);
      }
    });

    // 3. Layered grass cap & top rim
    ctx.fillStyle = outline;
    ctx.fillRect(bodyX, 3, bodyW, 13);

    ctx.fillStyle = grassShadow;
    ctx.fillRect(bodyX + 1, 11, bodyW - 2, 4);

    ctx.fillStyle = grassMid;
    ctx.fillRect(bodyX + 1, 7, bodyW - 2, 5);

    ctx.fillStyle = grassBright;
    ctx.fillRect(bodyX + 1, 4, bodyW - 2, 4);

    ctx.fillStyle = grassSun;
    ctx.fillRect(bodyX + 2, 4, bodyW - 4, 2);

    // Grass tufts along top edge (outlined per-blade so no dark boxes overlap)
    for (let x = bodyX + 4; x < bodyX + bodyW - 5; x += 10) {
      const tuftH = 2 + (x % 3);
      const topY = 3 - tuftH;
      const bladeColor = x % 2 === 0 ? grassSun : grassBright;

      // 1px dark ink border around the single 3px-wide blade
      ctx.fillStyle = outline;
      ctx.fillRect(x - 1, topY - 1, 5, tuftH + 2);

      // Blade fill
      ctx.fillStyle = bladeColor;
      ctx.fillRect(x, topY, 3, tuftH + 1);
    }

    // 4. Hanging roots under floating platforms
    if (!isGround) {
      const rootSpots = [
        Math.round(bodyX + bodyW * 0.16),
        Math.round(bodyX + bodyW * 0.82)
      ];
      rootSpots.forEach((rx, idx) => {
        const rLen = idx === 0 ? 5 : 6;
        ctx.fillStyle = outline;
        ctx.fillRect(rx - 1, 41, 5, rLen + 1);
        ctx.fillStyle = rootColor;
        ctx.fillRect(rx, 41, 3, rLen);
      });
    }

    texture.refresh();
    return key;
  }

  // Make a flower that gently sways in the breeze.
  function addFlower(x, y, colour) {
    const flower = scene.add.container(x, y);
    const art = scene.add.graphics();

    // Stem
    art.fillStyle(0x2b6e37);
    art.fillRect(-1, -13, 2, 14);

    // Leaf
    art.fillStyle(0x58c24d);
    art.fillRect(1, -8, 6, 3);

    // Petals
    art.fillStyle(colour);
    art.fillRect(-2, -19, 4, 4);
    art.fillRect(-6, -15, 4, 4);
    art.fillRect(2, -15, 4, 4);
    art.fillRect(-2, -11, 4, 4);

    // Flower centre
    art.fillStyle(0xffe066);
    art.fillRect(-2, -15, 4, 4);

    flower.add(art);
    flower.setDepth(3);

    scene.tweens.add({
      targets: flower,
      angle: { from: -8, to: 8 },
      duration: 950 + Math.random() * 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    return flower;
  }

  // Checkpoint banner post that brightens when reached
  function addCheckpointBanner(x, y) {
    const banner = scene.add.container(x, y);
    const art = scene.add.graphics();

    // Wooden post
    art.fillStyle(0x181425);
    art.fillRect(-3, -34, 6, 34);
    art.fillStyle(0x9c6234);
    art.fillRect(-2, -33, 4, 32);

    // Crimson ninja pennant
    art.fillStyle(0x181425);
    art.fillRect(2, -33, 13, 10);
    art.fillStyle(0xe43b44);
    art.fillRect(3, -32, 11, 8);
    art.fillStyle(0xffe066);
    art.fillRect(6, -29, 3, 2);

    banner.add(art);
    banner.setDepth(5);
    return banner;
  }

  function addPlatform(x, y, width = 150, checkpoint = false, index = 0, isGround = false) {
    const key = createPlatformTexture(width, isGround);
    const platform = group.create(x, y, key);

    platform.setOrigin(0.5, 0.5);
    platform.refreshBody();

    platform.isCheckpoint = checkpoint;
    platform.reached = false;

    const surfaceY = y - 21;

    // Add swaying flowers on select platforms
    if (!isGround && index % 3 !== 1) {
      const flowerColour = index % 2 === 0 ? 0xff85a6 : 0xf0beff;
      const flower = addFlower(x - width * 0.24, surfaceY, flowerColour);
      platform.decorations ??= [];
      platform.decorations.push(flower);
    }

    // Add a small grass/clover tuft on the other side
    if (!isGround && index % 2 === 0) {
      const plant = scene.add.graphics();
      const px = Math.round(x + width * 0.24);

      // Stem
      plant.fillStyle(0x181425);
      plant.fillRect(px - 1, surfaceY - 9, 3, 9);
      plant.fillStyle(0x368c44);
      plant.fillRect(px, surfaceY - 8, 1, 8);

      // Left leaf
      plant.fillStyle(0x181425);
      plant.fillRect(px - 5, surfaceY - 7, 5, 4);
      plant.fillStyle(0x66cf57);
      plant.fillRect(px - 4, surfaceY - 6, 3, 2);

      // Right leaf
      plant.fillStyle(0x181425);
      plant.fillRect(px + 1, surfaceY - 10, 5, 4);
      plant.fillStyle(0xa9f06e);
      plant.fillRect(px + 2, surfaceY - 9, 3, 2);

      plant.setDepth(3);
      platform.decorations ??= [];
      platform.decorations.push(plant);
    }

    // Checkpoint banner
    if (checkpoint) {
      platform.checkpointBanner = addCheckpointBanner(x + width * 0.32, surfaceY);
    }

    return platform;
  }

  // Starting ground
  addPlatform(480, 2970, 960, false, 0, true);

  // Grasslands climbing route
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
    const isCheckpoint = i === 9 || i === 17;
    addPlatform(item[0], item[1], item[2], isCheckpoint, i + 1, false);
  });

  return group;
}
