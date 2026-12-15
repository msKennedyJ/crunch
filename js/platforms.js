
export function createPlatforms(scene) {
  const group = scene.physics.add.staticGroup();

  // Create a detailed pixel-art platform texture.
  function createPlatformTexture(width) {
    const key = `grass-platform-${width}`;

    if (scene.textures.exists(key)) return key;

    const height = 42;
    const texture = scene.textures.createCanvas(key, width, height);
    const ctx = texture.getContext();

    ctx.imageSmoothingEnabled = false;

    // Main soil layer
    ctx.fillStyle = '#79502f';
    ctx.fillRect(0, 11, width, 31);

    // Deep soil underneath
    ctx.fillStyle = '#513725';
    ctx.fillRect(0, 34, width, 8);

    // Warm soil highlights
    ctx.fillStyle = '#a36b3c';
    ctx.fillRect(5, 15, width - 10, 4);
    ctx.fillRect(12, 22, width - 24, 2);

    // Soil shadows and texture
    for (let x = 8; x < width - 8; x += 19) {
      const y = 19 + (x % 4) * 3;

      ctx.fillStyle = '#563a2b';
      ctx.fillRect(x, y, 5, 3);

      ctx.fillStyle = '#c18a51';
      ctx.fillRect(x + 7, y + 6, 3, 2);
    }

    // Small stones
    const stonePositions = [
      [width * 0.18, 27],
      [width * 0.48, 17],
      [width * 0.78, 29]
    ];

    stonePositions.forEach(([x, y], i) => {
      ctx.fillStyle = '#766f62';
      ctx.fillRect(x, y, 8, 5);

      ctx.fillStyle = '#aaa18b';
      ctx.fillRect(x + 1, y, 5, 2);

      ctx.fillStyle = '#494b43';
      ctx.fillRect(x + 5, y + 3, 3, 2);
    });

    // Grass underneath the soil edge
    ctx.fillStyle = '#28643c';
    ctx.fillRect(0, 8, width, 8);

    // Main grass surface
    ctx.fillStyle = '#378e43';
    ctx.fillRect(0, 5, width, 10);

    // Bright green top
    ctx.fillStyle = '#64c956';
    ctx.fillRect(0, 3, width, 7);

    // Sunlit highlights
    ctx.fillStyle = '#a1e86b';
    ctx.fillRect(0, 3, width, 2);
    ctx.fillRect(5, 5, width - 10, 2);

    // Uneven grass blades
    for (let x = 4; x < width - 4; x += 11) {
      const bladeHeight = 2 + (x % 3);

      ctx.fillStyle = x % 2 === 0 ? '#75d85d' : '#4cac49';
      ctx.fillRect(x, 3 - bladeHeight, 3, bladeHeight + 2);
    }

    // Grass overhangs
    ctx.fillStyle = '#347c3e';
    ctx.fillRect(0, 10, 5, 5);
    ctx.fillRect(width - 5, 9, 5, 6);

    // Hanging roots
    ctx.fillStyle = '#a16a3e';
    ctx.fillRect(15, 36, 3, 6);
    ctx.fillRect(17, 38, 3, 3);
    ctx.fillRect(width - 27, 35, 3, 7);
    ctx.fillRect(width - 30, 38, 3, 3);

    // Tiny grass tufts on the sides
    ctx.fillStyle = '#65bd4d';
    ctx.fillRect(2, 12, 3, 4);
    ctx.fillRect(width - 5, 12, 3, 4);

    texture.refresh();
    return key;
  }

  // Make a flower that gently sways in the breeze.
  function addFlower(x, y, colour) {
    const flower = scene.add.container(x, y);

    const art = scene.add.graphics();

    // Stem
    art.fillStyle(0x347b3d);
    art.fillRect(-1, -13, 2, 14);

    // Leaf
    art.fillStyle(0x55b94b);
    art.fillRect(1, -8, 6, 3);

    // Petals
    art.fillStyle(colour);
    art.fillRect(-2, -19, 4, 4);
    art.fillRect(-6, -15, 4, 4);
    art.fillRect(2, -15, 4, 4);
    art.fillRect(-2, -11, 4, 4);

    // Flower centre
    art.fillStyle(0xffd85b);
    art.fillRect(-2, -15, 4, 4);

    flower.add(art);
    flower.setDepth(3);

    scene.tweens.add({
      targets: flower,
      angle: { from: -7, to: 7 },
      duration: 950 + Math.random() * 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    return flower;
  }

  function addPlatform(x, y, width = 150, checkpoint = false, index = 0) {
    const key = createPlatformTexture(width);

    const platform = group.create(x, y, key);

    platform.setOrigin(0.5, 0.5);
    platform.refreshBody();

    platform.isCheckpoint = checkpoint;
    platform.reached = false;

    // Add flowers and small plants.
    const surfaceY = y - 19;

    if (index % 3 !== 1) {
      const flowerColour = index % 2 === 0 ? 0xff83a5 : 0xe9b7ff;
      const flower = addFlower(
        x - width * 0.25,
        surfaceY,
        flowerColour
      );

      platform.decorations ??= [];
      platform.decorations.push(flower);
    }

    // Add a small plant on the other side.
    if (index % 2 === 0) {
      const plant = scene.add.graphics();

      plant.fillStyle(0x287d3c);
      plant.fillRect(x + width * 0.25, surfaceY - 8, 3, 8);
      plant.fillRect(x + width * 0.25 - 4, surfaceY - 7, 5, 3);
      plant.fillRect(x + width * 0.25 + 2, surfaceY - 11, 5, 3);

      plant.setDepth(3);

      platform.decorations ??= [];
      platform.decorations.push(plant);
    }

    // Special golden marker for checkpoints.
    if (checkpoint) {
      const marker = scene.add.graphics();

      marker.fillStyle(0xffd85b);
      marker.fillTriangle(
        x, y - 43,
        x - 8, y - 29,
        x + 8, y - 29
      );

      marker.fillStyle(0xfff2a3);
      marker.fillRect(x - 2, y - 38, 4, 5);

      marker.setDepth(5);
      platform.checkpointMarker = marker;
    }

    return platform;
  }

  // Starting ground
  addPlatform(480, 2970, 960, false, 0);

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

    addPlatform(
      item[0],
      item[1],
      item[2],
      isCheckpoint,
      i + 1
    );
  });

  return group;
}
