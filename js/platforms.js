
export function createPlatforms(scene) {
  const group = scene.physics.add.staticGroup();

  // Reuse textures so we don't create duplicates.
  const createPlatformTexture = (width, key) => {
    if (scene.textures.exists(key)) return;

    const height = 34;
    const canvas = scene.textures.createCanvas(key, width, height);
    const ctx = canvas.getContext();

    // Main dirt body
    ctx.fillStyle = '#89532f';
    ctx.fillRect(0, 9, width, 25);

    // Darker dirt layer
    ctx.fillStyle = '#633b29';
    ctx.fillRect(0, 27, width, 7);

    // Dirt highlights
    ctx.fillStyle = '#a96b3c';
    ctx.fillRect(5, 12, width - 10, 4);

    // Small dirt details
    ctx.fillStyle = '#d69a55';
    for (let x = 12; x < width - 8; x += 31) {
      ctx.fillRect(x, 19 + (x % 3) * 2, 4, 3);
    }

    // Grass base
    ctx.fillStyle = '#287b43';
    ctx.fillRect(0, 5, width, 9);

    // Bright grass surface
    ctx.fillStyle = '#55bd50';
    ctx.fillRect(0, 3, width, 7);

    // Light green highlight
    ctx.fillStyle = '#a1e66c';
    ctx.fillRect(0, 3, width, 3);

    // Grass blades along the top
    ctx.fillStyle = '#75d65a';
    for (let x = 5; x < width - 5; x += 13) {
      ctx.fillRect(x, 0, 3, 5);
    }

    // Hanging grass on the edges
    ctx.fillStyle = '#398d43';
    ctx.fillRect(0, 10, 5, 5);
    ctx.fillRect(width - 5, 10, 5, 5);

    // Small roots
    ctx.fillStyle = '#b47a43';
    ctx.fillRect(13, 30, 3, 4);
    ctx.fillRect(width - 22, 29, 3, 5);

    // Flowers, spaced along the platform
    ctx.fillStyle = '#ffe56b';
    ctx.fillRect(Math.floor(width * 0.25), 0, 4, 4);
    ctx.fillRect(Math.floor(width * 0.72), 1, 4, 4);

    // Flower centres
    ctx.fillStyle = '#f28a45';
    ctx.fillRect(Math.floor(width * 0.25) + 1, 1, 2, 2);
    ctx.fillRect(Math.floor(width * 0.72) + 1, 2, 2, 2);

    canvas.refresh();
  };

  const addPlatform = (
    x,
    y,
    width = 150,
    checkpoint = false
  ) => {
    const key = `grass-platform-${width}`;

    createPlatformTexture(width, key);

    const platform = group.create(x, y, key);

    platform.setOrigin(0.5, 0.5);
    platform.refreshBody();

    platform.isCheckpoint = checkpoint;
    platform.reached = false;

    // Checkpoints get a special visual marker.
    if (checkpoint) {
      const marker = scene.add.text(
        x,
        y - 30,
        '✦',
        {
          fontFamily: 'monospace',
          fontSize: '24px',
          color: '#ffe56b',
          stroke: '#633b29',
          strokeThickness: 3
        }
      );

      marker.setOrigin(0.5);
      marker.setDepth(5);
      platform.checkpointMarker = marker;
    }

    return platform;
  };

  // Starting ground
  addPlatform(480, 2970, 960);

  // Climbing platforms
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
      isCheckpoint
    );
  });

  return group;
}
