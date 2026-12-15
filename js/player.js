
export function createPlayer(scene, x, y) {
  const key = 'crunch-hero';
  const W = 32;
  const H = 40;
  const frameNames = ['idle0', 'idle1', 'run0', 'run1', 'jump', 'fall'];

  if (!scene.textures.exists(key)) {
    const canvas = scene.textures.createCanvas(key, W * 6, H);
    const ctx = canvas.getContext();

    const drawFrame = (index, pose) => {
      ctx.save();
      ctx.translate(index * W, 0);
      ctx.clearRect(0, 0, W, H);

      const p = (x, y, w, h, color) => {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, h);
      };

      const dark = '#07565f';
      const outline = '#06434c';
      const teal = '#20bca9';
      const light = '#55dfc2';
      const pale = '#a0f5df';
      const skin = '#b8ffe9';
      const eye = '#102f3a';
      const white = '#ffffff';
      const pink = '#ff9caa';

      const running = pose === 'run';
      const jumping = pose === 'jump';
      const falling = pose === 'fall';
      const step = index % 2 === 0 ? 1 : -1;

      // Legs
      if (running) {
        p(10, 29, 5, 8, outline);
        p(20, 29 + step, 5, 8, outline);
        p(8, 35, 8, 3, dark);
        p(19, 35 - step, 8, 3, dark);
      } else if (jumping) {
        p(9, 29, 6, 6, outline);
        p(19, 29, 6, 6, outline);
        p(7, 33, 8, 3, dark);
        p(19, 33, 8, 3, dark);
      } else if (falling) {
        p(10, 29, 5, 7, outline);
        p(19, 29, 5, 7, outline);
        p(8, 34, 8, 3, dark);
        p(18, 34, 8, 3, dark);
      } else {
        p(10, 29, 5, 7, outline);
        p(19, 29, 5, 7, outline);
        p(8, 34, 8, 3, dark);
        p(18, 34, 8, 3, dark);
      }

      // Arms
      if (running) {
        p(4, 18 + step, 5, 10, dark);
        p(23, 18 - step, 5, 10, dark);
        p(5, 19 + step, 3, 7, light);
        p(24, 19 - step, 3, 7, light);
      } else if (jumping) {
        p(2, 12, 5, 12, dark);
        p(25, 12, 5, 12, dark);
        p(3, 12, 3, 8, light);
        p(26, 12, 3, 8, light);
      } else if (falling) {
        p(2, 16, 6, 9, dark);
        p(24, 16, 6, 9, dark);
        p(3, 16, 4, 6, light);
        p(25, 16, 4, 6, light);
      } else {
        p(4, 19, 5, 9, dark);
        p(23, 19, 5, 9, dark);
        p(5, 20, 3, 6, light);
        p(24, 20, 3, 6, light);
      }

      // Torso outline
      p(8, 18, 17, 14, outline);
      p(9, 17, 15, 15, outline);

      // Torso
      p(9, 19, 15, 12, teal);
      p(10, 18, 13, 13, light);
      p(12, 20, 8, 2, pale);

      // Small chest badge
      p(15, 24, 4, 4, dark);
      p(16, 25, 2, 2, pale);

      // Neck
      p(13, 15, 7, 5, dark);
      p(14, 16, 5, 4, skin);

      // Head outline
      p(7, 3, 19, 15, outline);
      p(6, 6, 21, 10, outline);
      p(8, 2, 17, 16, outline);

      // Head and face
      p(8, 5, 17, 12, teal);
      p(9, 3, 15, 13, light);
      p(10, 4, 11, 2, pale);

      // Hair tuft
      p(10, 1, 5, 4, dark);
      p(13, 0, 5, 4, dark);
      p(15, 2, 4, 2, teal);

      // Ear
      p(24, 9, 4, 5, dark);
      p(25, 10, 2, 3, light);

      // Side-facing eye
      p(20, 7, 3, 5, eye);
      p(21, 7, 1, 2, white);

      // Nose
      p(25, 11, 3, 3, skin);
      p(27, 12, 2, 2, dark);

      // Cheek and smile
      p(20, 14, 4, 2, pink);
      p(22, 15, 4, 1, dark);

      // Small face highlight
      p(10, 7, 2, 2, pale);

      // Falling expression
      if (falling) {
        p(20, 7, 3, 5, white);
        p(21, 8, 1, 3, eye);
        p(23, 15, 3, 2, dark);
      }

      ctx.restore();
    };

    drawFrame(0, 'idle');
    drawFrame(1, 'idle');
    drawFrame(2, 'run');
    drawFrame(3, 'run');
    drawFrame(4, 'jump');
    drawFrame(5, 'fall');

    canvas.refresh();

    const texture = scene.textures.get(key);

    frameNames.forEach((name, i) => {
      texture.add(name, 0, i * W, 0, W, H);
    });
  }

  // Create animations
  const animations = [
    ['crunch-idle', ['idle0', 'idle1'], 3],
    ['crunch-run', ['run0', 'run1'], 10],
    ['crunch-jump', ['jump'], 1],
    ['crunch-fall', ['fall'], 1]
  ];

  animations.forEach(([name, frames, rate]) => {
    if (!scene.anims.exists(name)) {
      scene.anims.create({
        key: name,
        frames: frames.map(frame => ({
          key,
          frame
        })),
        frameRate: rate,
        repeat: name === 'crunch-jump' || name === 'crunch-fall' ? 0 : -1
      });
    }
  });

  const player = scene.physics.add.sprite(x, y, key, 'idle0');

  player.setDisplaySize(58, 72);
  player.setCollideWorldBounds(false);
  player.setBounce(0.04);
  player.body.setSize(19, 29);
  player.body.setOffset(7, 8);
  player.setDepth(10);

  player.anims.play('crunch-idle');

  // Change animation automatically
  scene.events.on('update', () => {
    if (!player.active || !player.body) return;

    const vx = player.body.velocity.x;
    const vy = player.body.velocity.y;
    const grounded =
      player.body.blocked.down || player.body.touching.down;

    let nextAnimation;

    if (!grounded && vy < -30) {
      nextAnimation = 'crunch-jump';
    } else if (!grounded && vy > 50) {
      nextAnimation = 'crunch-fall';
    } else if (grounded && Math.abs(vx) > 10) {
      nextAnimation = 'crunch-run';
    } else {
      nextAnimation = 'crunch-idle';
    }

    if (player.anims.currentAnim?.key !== nextAnimation) {
      player.anims.play(nextAnimation);
    }
  });

  return player;
}
