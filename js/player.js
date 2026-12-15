
export function createPlayer(scene, x, y) {
  const textureKey = 'crunch-hero';
  const frameWidth = 32;
  const frameHeight = 36;

  // Create the character spritesheet once.
  if (!scene.textures.exists(textureKey)) {
    const canvas = scene.textures.createCanvas(
      textureKey,
      frameWidth * 6,
      frameHeight
    );

    const ctx = canvas.getContext();

    const drawCharacter = (frame, pose = 'idle') => {
      ctx.save();
      ctx.translate(frame * frameWidth, 0);
      ctx.clearRect(0, 0, frameWidth, frameHeight);

      const pixel = (px, py, w, h, color) => {
        ctx.fillStyle = color;
        ctx.fillRect(px, py, w, h);
      };

      // Colours
      const dark = '#07565f';
      const teal = '#159c99';
      const light = '#36d6b9';
      const highlight = '#75f0d1';
      const white = '#ffffff';
      const eye = '#12333d';
      const cheek = '#ff9c9c';

      // Animation movement
      const running = pose === 'run';
      const runningStep = frame % 2 === 0 ? 1 : -1;
      const jumping = pose === 'jump';
      const falling = pose === 'fall';

      const bodyY = jumping ? 4 : falling ? 6 : 5;

      // Feet
      if (running) {
        pixel(7, 29, 7, 5, dark);
        pixel(19, 29 + runningStep, 7, 5, dark);
      } else {
        pixel(7, 30, 7, 5, dark);
        pixel(18, 30, 7, 5, dark);
      }

      pixel(8, 30, 5, 3, teal);
      pixel(19, 30, 5, 3, teal);

      // Arms
      if (running || jumping) {
        pixel(2, 17 + (running ? runningStep : -2), 5, 8, dark);
        pixel(25, 17 - (running ? runningStep : -2), 5, 8, dark);
        pixel(3, 18 + (running ? runningStep : -2), 3, 5, light);
        pixel(26, 18 - (running ? runningStep : -2), 3, 5, light);
      } else {
        pixel(2, 19, 5, 7, dark);
        pixel(25, 19, 5, 7, dark);
        pixel(3, 19, 3, 5, light);
        pixel(26, 19, 3, 5, light);
      }

      // Main body outline
      pixel(5, bodyY + 2, 22, 23, dark);
      pixel(4, bodyY + 6, 24, 16, dark);
      pixel(7, bodyY, 18, 27, dark);

      // Main body
      pixel(6, bodyY + 2, 20, 22, teal);
      pixel(5, bodyY + 6, 22, 15, light);
      pixel(8, bodyY + 1, 16, 24, light);

      // Top highlight
      pixel(10, bodyY + 2, 10, 2, highlight);
      pixel(7, bodyY + 5, 3, 3, highlight);

      // Eyes
      if (falling) {
        // Surprised eyes
        pixel(9, 12, 5, 6, eye);
        pixel(19, 12, 5, 6, eye);
        pixel(10, 13, 2, 2, white);
        pixel(20, 13, 2, 2, white);
      } else {
        // Big friendly eyes
        pixel(9, 12, 5, 6, eye);
        pixel(19, 12, 5, 6, eye);
        pixel(10, 12, 2, 2, white);
        pixel(20, 12, 2, 2, white);
      }

      // Rosy cheeks
      pixel(5, 20, 4, 2, cheek);
      pixel(23, 20, 4, 2, cheek);

      // Smile
      if (falling) {
        pixel(13, 22, 6, 3, eye);
        pixel(14, 23, 4, 1, white);
      } else {
        pixel(12, 22, 8, 2, eye);
        pixel(13, 24, 6, 2, eye);
        pixel(14, 23, 4, 1, white);
      }

      // Tiny decorative belly spot
      pixel(14, 28, 4, 2, '#159c99');

      ctx.restore();
    };

    // Six animation frames
    drawCharacter(0, 'idle');
    drawCharacter(1, 'idle');
    drawCharacter(2, 'run');
    drawCharacter(3, 'run');
    drawCharacter(4, 'jump');
    drawCharacter(5, 'fall');

    canvas.refresh();

    // Register individual frames
    const texture = scene.textures.get(textureKey);

    const frameNames = [
      'idle0',
      'idle1',
      'run0',
      'run1',
      'jump',
      'fall'
    ];

    frameNames.forEach((name, index) => {
      texture.add(
        name,
        0,
        index * frameWidth,
        0,
        frameWidth,
        frameHeight
      );
    });
  }

  // Create animations once
  const animations = [
    {
      key: 'crunch-idle',
      frames: ['idle0', 'idle1'],
      frameRate: 3,
      repeat: -1
    },
    {
      key: 'crunch-run',
      frames: ['run0', 'run1'],
      frameRate: 9,
      repeat: -1
    },
    {
      key: 'crunch-jump',
      frames: ['jump'],
      frameRate: 1,
      repeat: 0
    },
    {
      key: 'crunch-fall',
      frames: ['fall'],
      frameRate: 1,
      repeat: 0
    }
  ];

  animations.forEach(animation => {
    if (!scene.anims.exists(animation.key)) {
      scene.anims.create({
        key: animation.key,
        frames: animation.frames.map(frame => ({
          key: textureKey,
          frame
        })),
        frameRate: animation.frameRate,
        repeat: animation.repeat
      });
    }
  });

  // Create the player
  const player = scene.physics.add.sprite(
    x,
    y,
    textureKey,
    'idle0'
  );

  player.setDisplaySize(64, 72);

  // Allow falling below the level so main.js can respawn the player.
  player.setCollideWorldBounds(false);

  player.setBounce(0.04);

  // Collision box
  player.body.setSize(21, 27);
  player.body.setOffset(5, 7);

  player.setDepth(10);

  // Start idle animation
  player.anims.play('crunch-idle');

  // Automatically select animation based on movement
  scene.events.on('update', () => {
    if (!player.active || !player.body) return;

    const velocityY = player.body.velocity.y;
    const velocityX = player.body.velocity.x;
    const grounded = player.body.blocked.down ||
      player.body.touching.down;

    if (!grounded && velocityY < -30) {
      if (player.anims.currentAnim?.key !== 'crunch-jump') {
        player.anims.play('crunch-jump');
      }
    } else if (!grounded && velocityY > 50) {
      if (player.anims.currentAnim?.key !== 'crunch-fall') {
        player.anims.play('crunch-fall');
      }
    } else if (grounded && Math.abs(velocityX) > 10) {
      if (player.anims.currentAnim?.key !== 'crunch-run') {
        player.anims.play('crunch-run');
      }
    } else if (grounded) {
      if (player.anims.currentAnim?.key !== 'crunch-idle') {
        player.anims.play('crunch-idle');
      }
    }
  });

  return player;
}
