export function createPlatforms(scene) {
  const group = scene.physics.add.staticGroup();
  group.highestGeneratedY = 3000;
  group.lastX = 576;
  group.platformIndex = 0;

  // Create a detailed pixel-art platform texture.
  // kind: 'normal' | 'moving' | 'fragile' | 'ground'
  function createPlatformTexture(width, kind = 'normal') {
    const key = `platform-${width}-${kind}`;

    if (scene.textures.exists(key)) return key;

    const height = 46;
    const texture = scene.textures.createCanvas(key, width, height);
    const ctx = texture.getContext();

    ctx.imageSmoothingEnabled = false;

    const outline = '#181425';
    const isGround = kind === 'ground';

    // Palette shifts subtly by platform type for instant readability
    let soilDark = '#4a2e22';
    let soilMid = '#7a4b2a';
    let soilLight = '#a86c3c';
    let soilHi = '#cf9257';
    let grassShadow = '#235c38';
    let grassMid = '#368c44';
    let grassBright = '#66cf57';
    let grassSun = '#a9f06e';

    if (kind === 'moving') {
      // Sky-teal / breeze-accented turf for moving platforms
      grassShadow = '#1d5c63';
      grassMid = '#288a8e';
      grassBright = '#4ecdc4';
      grassSun = '#9ef7ee';
      soilMid = '#6b4938';
      soilLight = '#966950';
    } else if (kind === 'fragile') {
      // Sun-bleached / autumn-amber fragile turf
      grassShadow = '#7a4b1e';
      grassMid = '#b87628';
      grassBright = '#e8a838';
      grassSun = '#ffd66b';
      soilMid = '#693b28';
      soilLight = '#94563b';
    }

    const inset = isGround ? 0 : Math.min(6, Math.floor(width * 0.05));
    const bodyX = inset;
    const bodyW = Math.max(16, width - inset * 2);

    // 1. Dark ink outline
    ctx.fillStyle = outline;
    ctx.fillRect(bodyX, 6, bodyW, 34);
    if (!isGround && bodyW > 48) {
      ctx.fillRect(bodyX + 4, 40, bodyW - 8, 3);
    }

    // 2. Soil layers
    ctx.fillStyle = soilMid;
    ctx.fillRect(bodyX + 1, 13, bodyW - 2, 26);

    ctx.fillStyle = soilDark;
    ctx.fillRect(bodyX + 1, 33, bodyW - 2, 6);
    if (!isGround && bodyW > 48) {
      ctx.fillRect(bodyX + 5, 39, bodyW - 10, 3);
    }

    ctx.fillStyle = soilLight;
    ctx.fillRect(bodyX + 3, 15, bodyW - 6, 4);

    for (let x = bodyX + 8; x < bodyX + bodyW - 10; x += 21) {
      const py = 20 + (x % 3) * 4;
      ctx.fillStyle = soilDark;
      ctx.fillRect(x, py, 5, 3);

      ctx.fillStyle = soilHi;
      ctx.fillRect(x + 8, py + 4, 3, 2);
    }

    // 3. Top cap & rim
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

    // Per-blade top grass tufts (no dark square boxes)
    for (let x = bodyX + 4; x < bodyX + bodyW - 5; x += 10) {
      const tuftH = 2 + (x % 3);
      const topY = 3 - tuftH;
      const bladeColor = x % 2 === 0 ? grassSun : grassBright;

      ctx.fillStyle = outline;
      ctx.fillRect(x - 1, topY - 1, 5, tuftH + 2);

      ctx.fillStyle = bladeColor;
      ctx.fillRect(x, topY, 3, tuftH + 1);
    }

    // Hanging roots on floating platforms
    if (!isGround) {
      const rootSpots = [
        Math.round(bodyX + bodyW * 0.16),
        Math.round(bodyX + bodyW * 0.82)
      ];
      rootSpots.forEach((rx, idx) => {
        const rLen = idx === 0 ? 5 : 6;
        ctx.fillStyle = outline;
        ctx.fillRect(rx - 1, 41, 5, rLen + 1);
        ctx.fillStyle = soilHi;
        ctx.fillRect(rx, 41, 3, rLen);
      });
    }

    texture.refresh();
    return key;
  }

  function addFlower(x, y, colour) {
    const flower = scene.add.container(x, y);
    const art = scene.add.graphics();

    art.fillStyle(0x2b6e37);
    art.fillRect(-1, -13, 2, 14);

    art.fillStyle(0x58c24d);
    art.fillRect(1, -8, 6, 3);

    art.fillStyle(colour);
    art.fillRect(-2, -19, 4, 4);
    art.fillRect(-6, -15, 4, 4);
    art.fillRect(2, -15, 4, 4);
    art.fillRect(-2, -11, 4, 4);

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

  function addCheckpointBanner(x, y) {
    const banner = scene.add.container(x, y);
    const art = scene.add.graphics();

    art.fillStyle(0x181425);
    art.fillRect(-3, -34, 6, 34);
    art.fillStyle(0x9c6234);
    art.fillRect(-2, -33, 4, 32);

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

  // Picks a wider horizontal position across left, center-left, center-right, and right lanes
  function pickSpreadX(worldW, prevX, step) {
    const margin = 95;
    const minX = margin;
    const maxX = worldW - margin;

    // Alternate sides with wide horizontal jumps so platforms aren't bunched in the middle
    const goRight = prevX < worldW * 0.45 ? true : prevX > worldW * 0.55 ? false : step % 2 === 0;
    const jumpDist = Phaser.Math.Between(240, 460);
    let candidate = goRight ? prevX + jumpDist : prevX - jumpDist;

    // If too close to an edge, pick a strong target on the opposite half of the screen
    if (candidate < minX) {
      candidate = Phaser.Math.Between(Math.round(worldW * 0.52), maxX);
    } else if (candidate > maxX) {
      candidate = Phaser.Math.Between(minX, Math.round(worldW * 0.48));
    }

    // Avoid landing right on top of the previous X coordinate
    if (Math.abs(candidate - prevX) < 160) {
      candidate = prevX < worldW * 0.5
        ? Phaser.Math.Between(Math.round(worldW * 0.62), maxX)
        : Phaser.Math.Between(minX, Math.round(worldW * 0.38));
    }

    return Phaser.Math.Clamp(candidate, minX, maxX);
  }

  function createPlatform(x, y, width = 150, options = {}) {
    const {
      checkpoint = false,
      index = 0,
      isGround = false,
      kind = 'normal',
      moveRange = 95,
      moveSpeed = 1.4
    } = options;

    const texKind = isGround ? 'ground' : kind;
    const key = createPlatformTexture(width, texKind);
    const platform = group.create(x, y, key);

    platform.setOrigin(0.5, 0.5);
    platform.refreshBody();

    platform.isCheckpoint = checkpoint;
    platform.reached = false;
    platform.kind = kind;
    platform.baseX = x;
    platform.baseY = y;
    platform.prevX = x;
    platform.prevY = y;
    platform.moveRange = moveRange;
    platform.moveSpeed = moveSpeed;
    platform.movePhase = Math.random() * Math.PI * 2;
    platform.triggered = false;
    platform.fallen = false;
    platform.fragileTimer = 0;
    platform.decorations = [];

    const surfaceY = y - 21;

    if (!isGround && kind === 'normal' && index % 3 !== 1) {
      const flowerColour = index % 2 === 0 ? 0xff85a6 : 0xf0beff;
      platform.decorations.push(addFlower(x - width * 0.24, surfaceY, flowerColour));
    }

    if (checkpoint) {
      platform.checkpointBanner = addCheckpointBanner(x + width * 0.32, surfaceY);
      platform.decorations.push(platform.checkpointBanner);
    }

    return platform;
  }

  // Starting ground across the wider world
  const worldW = scene.physics.world.bounds.width || 1152;
  createPlatform(worldW / 2, 2970, worldW, false, 0, true);

  // Initial climb up to y = 1400 with wide horizontal spread
  let curY = 2840;
  let curX = worldW / 2;
  let step = 1;

  while (curY > 1400) {
    const difficulty = Phaser.Math.Clamp((2840 - curY) / 3500, 0, 1);
    const width = Math.round(
      Phaser.Math.Linear(175, 110, difficulty) + (Math.random() * 24 - 12)
    );
    curX = pickSpreadX(worldW, curX, step);

    const isCheckpoint = step % 10 === 0;
    let kind = 'normal';
    if (!isCheckpoint && step > 2) {
      const roll = Math.random();
      if (roll < 0.24 + difficulty * 0.2) kind = 'moving';
      else if (roll < 0.4 + difficulty * 0.2) kind = 'fragile';
    }

    createPlatform(curX, curY, width, {
      checkpoint: isCheckpoint,
      index: step,
      kind,
      moveRange: Phaser.Math.Between(70, 125),
      moveSpeed: 1.1 + difficulty * 1.1
    });

    curY -= Phaser.Math.Between(125, 152);
    step++;
  }

  group.highestGeneratedY = curY;
  group.lastX = curX;
  group.platformIndex = step;
  group.getTextureKey = createPlatformTexture;
  group.createBanner = addCheckpointBanner;
  group.pickSpreadX = pickSpreadX;

  return group;
}

export function spawnPlatformsUpTo(scene, group, targetTopY) {
  const worldW = scene.physics.world.bounds.width || 1152;

  while (group.highestGeneratedY > targetTopY) {
    const step = group.platformIndex;
    const heightClimbed = Math.max(0, 2840 - group.highestGeneratedY);
    const difficulty = 1 - Math.exp(-heightClimbed / 4200);

    const minW = Math.round(Phaser.Math.Linear(120, 78, difficulty));
    const maxW = Math.round(Phaser.Math.Linear(175, 118, difficulty));
    const width = Phaser.Math.Between(minW, maxW);

    const nextX = group.pickSpreadX
      ? group.pickSpreadX(worldW, group.lastX, step)
      : Phaser.Math.Clamp(
          group.lastX + (step % 2 === 0 ? 1 : -1) * Phaser.Math.Between(240, 440),
          95,
          worldW - 95
        );

    const minGapY = Math.round(Phaser.Math.Linear(122, 145, difficulty));
    const maxGapY = Math.round(Phaser.Math.Linear(148, 178, difficulty));
    const nextY = group.highestGeneratedY - Phaser.Math.Between(minGapY, maxGapY);

    const isCheckpoint = step % 12 === 0;
    let kind = 'normal';
    if (!isCheckpoint) {
      const roll = Math.random();
      const movingChance = 0.22 + difficulty * 0.25;
      const fragileChance = 0.16 + difficulty * 0.22;
      if (roll < movingChance) {
        kind = 'moving';
      } else if (roll < movingChance + fragileChance) {
        kind = 'fragile';
      }
    }

    const texKey = group.getTextureKey
      ? group.getTextureKey(width, kind)
      : `platform-${width}-${kind}`;

    if (!scene.textures.exists(texKey)) {
      const h = 46;
      const canvas = scene.textures.createCanvas(texKey, width, h);
      const ctx = canvas.getContext();
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#181425';
      ctx.fillRect(4, 5, width - 8, 36);
      ctx.fillStyle =
        kind === 'moving' ? '#288a8e' : kind === 'fragile' ? '#b87628' : '#368c44';
      ctx.fillRect(5, 6, width - 10, 10);
      ctx.fillStyle =
        kind === 'moving' ? '#9ef7ee' : kind === 'fragile' ? '#ffd66b' : '#a9f06e';
      ctx.fillRect(6, 6, width - 12, 3);
      ctx.fillStyle =
        kind === 'moving' ? '#6b4938' : kind === 'fragile' ? '#693b28' : '#7a4b2a';
      ctx.fillRect(5, 16, width - 10, 23);
      canvas.refresh();
    }

    const plat = group.create(nextX, nextY, texKey);
    plat.setOrigin(0.5, 0.5);
    plat.refreshBody();
    plat.isCheckpoint = isCheckpoint;
    plat.reached = false;
    plat.kind = kind;
    plat.baseX = nextX;
    plat.baseY = nextY;
    plat.prevX = nextX;
    plat.prevY = nextY;
    plat.moveRange = Phaser.Math.Between(75, 135);
    plat.moveSpeed = 1.2 + difficulty * 1.4;
    plat.movePhase = Math.random() * Math.PI * 2;
    plat.triggered = false;
    plat.fallen = false;
    plat.fragileTimer = 0;
    plat.decorations = [];

    if (isCheckpoint && group.createBanner) {
      const banner = group.createBanner(nextX + width * 0.32, nextY - 21);
      plat.checkpointBanner = banner;
      plat.decorations.push(banner);
    }

    group.highestGeneratedY = nextY;
    group.lastX = nextX;
    group.platformIndex++;
  }
}

export function updatePlatforms(scene, group, time, delta, player) {
  const dt = Math.min(delta || 16.67, 50) / 1000;
  const children = group.getChildren();

  for (let i = 0; i < children.length; i++) {
    const plat = children[i];
    if (!plat.active || !plat.body) continue;

    plat.prevX = plat.x;
    plat.prevY = plat.y;

    if (plat.kind === 'moving' && plat.body.enable) {
      const offset =
        Math.sin(time * 0.0015 * plat.moveSpeed + plat.movePhase) * plat.moveRange;
      plat.x = plat.baseX + offset;
      plat.refreshBody();

      const dx = plat.x - plat.prevX;
      // Carry the player along when standing on a moving platform
      if (
        player &&
        player.body &&
        (player.body.blocked.down || player.body.touching.down) &&
        Math.abs(player.body.bottom - plat.body.top) <= 8 &&
        player.x >= plat.x - plat.displayWidth * 0.55 &&
        player.x <= plat.x + plat.displayWidth * 0.55
      ) {
        player.x += dx;
      }

      if (plat.decorations) {
        plat.decorations.forEach((d) => {
          if (d && d.active) d.x += dx;
        });
      }
    }

    if (plat.kind === 'fragile' && plat.triggered && !plat.fallen) {
      plat.fragileTimer = (plat.fragileTimer || 0) + dt;
      // Visible horizontal shake before dropping
      plat.x = plat.baseX + Math.sin(time * 0.07) * 5;
      plat.refreshBody();

      if (plat.fragileTimer >= 0.45) {
        plat.fallen = true;
        plat.body.enable = false;

        scene.tweens.add({
          targets: plat,
          y: plat.baseY + 150,
          alpha: 0,
          duration: 320,
          ease: 'Quad.easeIn',
          onComplete: () => {
            if (!plat.active) return;

            // Respawn after a short interval (2.2s)
            scene.time.delayedCall(2200, () => {
              if (!plat.active || !plat.body) return;
              plat.setPosition(plat.baseX, plat.baseY);
              plat.setAlpha(0);
              plat.triggered = false;
              plat.fallen = false;
              plat.fragileTimer = 0;
              plat.body.enable = true;
              plat.refreshBody();

              scene.tweens.add({
                targets: plat,
                alpha: 1,
                duration: 240,
                ease: 'Quad.easeOut'
              });
            });
          }
        });
      }
    }
  }
}

export function createSpringTexture(scene) {
  const key = 'ninja-spring-pad';
  if (scene.textures.exists(key)) return key;

  const w = 28;
  const h = 16;
  const canvas = scene.textures.createCanvas(key, w, h);
  const ctx = canvas.getContext();
  ctx.imageSmoothingEnabled = false;

  const outline = '#181425';
  const coilDark = '#5c6b73';
  const coilLight = '#9eb3c2';
  const topRed = '#e43b44';
  const topHi = '#ff858d';

  // Coil zig-zag base
  ctx.fillStyle = outline;
  ctx.fillRect(5, 7, 18, 8);
  ctx.fillStyle = coilDark;
  ctx.fillRect(6, 8, 16, 2);
  ctx.fillRect(8, 10, 12, 2);
  ctx.fillRect(6, 12, 16, 2);
  ctx.fillStyle = coilLight;
  ctx.fillRect(7, 8, 6, 1);
  ctx.fillRect(7, 12, 6, 1);

  // Bouncy crimson launch cap
  ctx.fillStyle = outline;
  ctx.fillRect(2, 2, 24, 6);
  ctx.fillStyle = topRed;
  ctx.fillRect(3, 3, 22, 4);
  ctx.fillStyle = topHi;
  ctx.fillRect(4, 3, 18, 2);

  canvas.refresh();
  return key;
}

export function createSpringsGroup(scene) {
  return scene.physics.add.staticGroup();
}

export function maybeAttachSpring(scene, springsGroup, platform) {
  if (!springsGroup || !platform || platform.kind === 'fragile') return null;
  if (platform.displayWidth < 100) return null;

  // ~22% chance on normal/moving platforms
  if (Math.random() > 0.22) return null;

  const texKey = createSpringTexture(scene);
  const offsetX = Phaser.Math.Between(-24, 24);
  const springY = platform.y - 21 - 7; // Sits flush on top of the 46px platform

  const spring = springsGroup.create(platform.x + offsetX, springY, texKey);
  spring.setOrigin(0.5, 0.5);
  spring.refreshBody();
  spring.parentPlatform = platform;
  spring.offsetX = offsetX;
  spring.cooldown = 0;

  return spring;
}

export function syncSpringsWithPlatforms(springsGroup, delta) {
  if (!springsGroup) return;
  const dt = Math.min(delta || 16.67, 50) / 1000;

  springsGroup.getChildren().forEach((spring) => {
    if (!spring.active || !spring.body) return;

    if (spring.cooldown > 0) {
      spring.cooldown = Math.max(0, spring.cooldown - dt);
    }

    const plat = spring.parentPlatform;
    if (plat && plat.active && plat.body && plat.body.enable) {
      const targetX = plat.x + spring.offsetX;
      const targetY = plat.y - 21 - 7;
      if (Math.abs(spring.x - targetX) > 0.1 || Math.abs(spring.y - targetY) > 0.1) {
        spring.setPosition(targetX, targetY);
        spring.refreshBody();
      }
    }
  });
}

export function createStarTexture(scene) {
  const key = 'ninja-star-collectible';
  if (scene.textures.exists(key)) return key;

  const w = 22;
  const h = 22;
  const canvas = scene.textures.createCanvas(key, w, h);
  const ctx = canvas.getContext();
  ctx.imageSmoothingEnabled = false;

  const outline = '#181425';
  const goldDark = '#e09f1f';
  const goldBright = '#ffe066';
  const shine = '#fffbe0';

  // Pixel star silhouette
  ctx.fillStyle = outline;
  ctx.fillRect(9, 1, 4, 4);
  ctx.fillRect(2, 7, 18, 4);
  ctx.fillRect(4, 11, 14, 4);
  ctx.fillRect(3, 15, 5, 5);
  ctx.fillRect(14, 15, 5, 5);

  // Star body
  ctx.fillStyle = goldDark;
  ctx.fillRect(10, 2, 2, 14);
  ctx.fillRect(3, 8, 16, 2);
  ctx.fillRect(5, 11, 12, 3);
  ctx.fillRect(4, 15, 3, 4);
  ctx.fillRect(15, 15, 3, 4);

  // Highlight
  ctx.fillStyle = goldBright;
  ctx.fillRect(10, 3, 2, 6);
  ctx.fillRect(5, 8, 9, 2);

  ctx.fillStyle = shine;
  ctx.fillRect(10, 4, 1, 2);

  canvas.refresh();
  return key;
}

export function createStarsGroup(scene) {
  return scene.physics.add.staticGroup();
}

export function maybeAttachStar(scene, starsGroup, platform) {
  if (!starsGroup || !platform || platform.kind === 'ground') return null;

  // ~45% chance to place a star above a platform
  if (Math.random() > 0.45) return null;

  const texKey = createStarTexture(scene);
  const offsetX = Phaser.Math.Between(-28, 28);
  const starY = platform.y - 21 - 28; // Floats slightly above the platform top

  const star = starsGroup.create(platform.x + offsetX, starY, texKey);
  star.setOrigin(0.5, 0.5);
  star.refreshBody();
  star.baseY = starY;
  star.bobPhase = Math.random() * Math.PI * 2;

  return star;
}

export function updateStars(starsGroup, time) {
  if (!starsGroup) return;

  starsGroup.getChildren().forEach((star) => {
    if (!star.active) return;
    star.y = star.baseY + Math.sin(time * 0.004 + star.bobPhase) * 4;
  });
}
