export function createPlayer(scene, x, y) {
  const key = 'crunch-hero';
  const W = 32;
  const H = 40;
  const frameNames = ['idle0', 'idle1', 'run0', 'run1', 'jump', 'fall'];

  // Remember the base scale from setDisplaySize(58, 72) so squash/stretch stays exact
  const baseScaleX = 58 / W;
  const baseScaleY = 72 / H;

  if (!scene.textures.exists(key)) {
    const canvas = scene.textures.createCanvas(key, W * frameNames.length, H);
    const ctx = canvas.getContext();

    const drawFrame = (index, pose) => {
      ctx.save();
      ctx.translate(index * W, 0);
      ctx.clearRect(0, 0, W, H);

      // Pixel helper
      const p = (px, py, pw, ph, color) => {
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(px), Math.round(py), Math.round(pw), Math.round(ph));
      };

      // Kawaii Ninja Palette
      const outline = '#181425';   // Deep midnight ink
      const suitDark = '#262b44';  // Dark navy stealth suit
      const suitMid = '#3a4466';   // Suit highlight
      const scarf = '#e43b44';     // Vibrant crimson ninja headband/scarf
      const scarfHi = '#ff7777';   // Scarf highlight
      const skin = '#ffd5b8';      // Warm skin tone
      const blush = '#ff8da1';     // Kawaii cheek blush
      const eye = '#181425';       // Large dark anime eyes
      const white = '#ffffff';     // Eye sparkle & headband plate
      const metal = '#9badb7';     // Katana & headband metal
      const gold = '#fee761';      // Katana hilt wrap

      const isIdle = pose === 'idle';
      const running = pose === 'run';
      const jumping = pose === 'jump';
      const falling = pose === 'fall';

      // Animation offsets
      const bob = isIdle && index === 1 ? 1 : 0;
      const runStep = running ? (index % 2 === 0 ? -1 : 1) : 0;
      const tailWave = index % 2 === 0 ? 0 : 1;

      // 1. Katana strapped diagonally on the back
      p(7, 13 + bob, 2, 2, gold);     // Hilt pommel
      p(8, 15 + bob, 3, 3, metal);    // Crossguard
      p(10, 18 + bob, 3, 3, outline); // Scabbard
      p(12, 21 + bob, 3, 3, outline);
      p(14, 24 + bob, 3, 4, outline);

      // 2. Flowing Headband Tails (stream back cleanly during jump/fall)
      const tailY = 9 + bob + (jumping ? 1 : falling ? -2 : 0);
      p(3, tailY, 5, 3, outline);
      p(4, tailY + 1, 4, 1, scarf);
      p(1, tailY + 1 + tailWave, 4, 3, outline);
      p(1, tailY + 2 + tailWave, 3, 1, scarfHi);

      // 3. Legs & Ninja Tabi Boots
      if (running) {
        p(11 + runStep, 29, 4, 6, outline);
        p(12 + runStep, 30, 2, 4, suitDark);
        p(11 + runStep, 34, 5, 3, white);

        p(18 - runStep, 28, 4, 6, outline);
        p(19 - runStep, 29, 2, 4, suitDark);
        p(18 - runStep, 33, 5, 3, white);
      } else if (jumping) {
        // Unified leaping stance: lead knee tucked forward, trail foot extended back
        p(19, 27, 4, 5, outline);
        p(20, 28, 2, 3, suitDark);
        p(20, 31, 5, 3, white);

        p(9, 29, 4, 5, outline);
        p(10, 30, 2, 3, suitDark);
        p(7, 33, 5, 3, white);
      } else if (falling) {
        // Relaxed descending legs
        p(11, 29, 4, 7, outline);
        p(12, 30, 2, 5, suitDark);
        p(11, 35, 4, 3, white);

        p(18, 29, 4, 7, outline);
        p(19, 30, 2, 5, suitDark);
        p(18, 35, 4, 3, white);
      } else {
        // Idle stance
        p(11, 29, 4, 7, outline);
        p(12, 30, 2, 5, suitDark);
        p(11, 35, 5, 3, white);

        p(18, 29, 4, 7, outline);
        p(19, 30, 2, 5, suitDark);
        p(18, 35, 5, 3, white);
      }

      // 4. Torso (Compact chibi tunic + crimson sash)
      p(10, 19 + bob, 13, 11, outline);
      p(11, 20 + bob, 11, 9, suitDark);
      p(12, 20 + bob, 8, 7, suitMid);
      // Crimson waist sash
      p(10, 26 + bob, 13, 3, scarf);
      p(12, 26 + bob, 5, 1, scarfHi);

      // 5. Arms (Balanced counter-swing instead of stiff straight-up sticks)
      if (running) {
        p(4, 21 + runStep, 7, 4, outline);
        p(5, 22 + runStep, 5, 2, suitMid);
        p(3, 22 + runStep, 2, 2, skin);
      } else if (jumping) {
        // Back arm swept back, front arm angled slightly out for balance
        p(5, 20, 6, 4, outline);
        p(6, 21, 4, 2, suitMid);

        p(22, 18, 4, 5, outline);
        p(23, 19, 2, 3, suitMid);
      } else if (falling) {
        p(5, 18, 5, 4, outline);
        p(6, 19, 3, 2, suitMid);
        p(23, 18, 5, 4, outline);
        p(24, 19, 3, 2, suitMid);
      } else {
        p(8, 20 + bob, 3, 7, outline);
        p(9, 21 + bob, 1, 5, suitMid);
        p(22, 20 + bob, 3, 7, outline);
        p(23, 21 + bob, 1, 5, suitMid);
      }

      // 6. Big Rounded Kawaii Head (Hood + Face Opening)
      const hy = 3 + bob;
      p(9, hy, 15, 17, outline);
      p(7, hy + 2, 19, 13, outline);
      p(6, hy + 4, 21, 9, outline);

      p(9, hy + 1, 15, 15, suitDark);
      p(7, hy + 3, 19, 11, suitDark);
      p(10, hy + 2, 12, 3, suitMid);

      // Spiky cute hair tufts peeking out top
      p(11, hy - 2, 3, 3, outline);
      p(15, hy - 3, 4, 4, outline);
      p(12, hy - 1, 2, 2, suitMid);
      p(16, hy - 2, 2, 3, suitMid);

      // Face skin cutout
      p(11, hy + 6, 13, 8, skin);
      p(10, hy + 7, 15, 6, skin);

      // 7. Crimson Ninja Headband & Metal Forehead Plate
      p(7, hy + 4, 19, 3, scarf);
      p(9, hy + 4, 14, 1, scarfHi);
      p(16, hy + 4, 6, 3, metal);
      p(17, hy + 5, 4, 1, white);

      // 8. Kawaii Eyes & Blush
      if (falling) {
        p(13, hy + 8, 2, 1, eye);
        p(14, hy + 9, 2, 1, eye);
        p(13, hy + 10, 2, 1, eye);

        p(21, hy + 8, 2, 1, eye);
        p(20, hy + 9, 2, 1, eye);
        p(21, hy + 10, 2, 1, eye);
      } else {
        p(13, hy + 8, 3, 4, eye);
        p(14, hy + 8, 1, 2, white);
        p(20, hy + 8, 3, 4, eye);
        p(21, hy + 8, 1, 2, white);
      }

      p(11, hy + 11, 2, 1, blush);
      p(23, hy + 11, 2, 1, blush);

      p(10, hy + 12, 15, 3, suitDark);
      p(11, hy + 12, 13, 1, suitMid);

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
    ['crunch-idle', ['idle0', 'idle1'], 4],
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

  player.setScale(baseScaleX, baseScaleY);
  player.setCollideWorldBounds(false);
  player.setBounce(0.04);
  player.body.setSize(16, 28);
  player.body.setOffset(9, 9);
  player.setDepth(10);
  player.wasGrounded = true;
  player.squashTimer = 0;

  player.anims.play('crunch-idle');

  // Change animation, tilt with vertical motion, and squash on landing
  scene.events.on('update', (time, delta) => {
    if (!player.active || !player.body) return;

    const dt = Math.min(delta || 16.67, 50) / 1000;
    const vx = player.body.velocity.x;
    const vy = player.body.velocity.y;
    const grounded =
      player.body.blocked.down || player.body.touching.down;

    if (vx < -10) {
      player.setFlipX(true);
    } else if (vx > 10) {
      player.setFlipX(false);
    }

    // Trigger a brief landing squash when touching down after being airborne
    if (grounded && !player.wasGrounded && vy >= 0) {
      player.squashTimer = 0.09;
    }
    player.wasGrounded = grounded;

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

    // Smoothly tilt with upward/downward velocity so the arc feels natural
    const dirSign = player.flipX ? -1 : 1;
    let targetAngle = 0;
    if (!grounded) {
      // Lean slightly forward on the way up, slightly back as gravity pulls down
      targetAngle = Phaser.Math.Clamp(-vy * 0.015, -8, 6) * dirSign;
    }
    player.angle = Phaser.Math.Linear(player.angle, targetAngle, Math.min(1, dt * 14));

    // Squash & stretch recovery
    let targetScaleX = baseScaleX;
    let targetScaleY = baseScaleY;

    if (player.squashTimer > 0) {
      player.squashTimer = Math.max(0, player.squashTimer - dt);
      targetScaleX = baseScaleX * 1.14;
      targetScaleY = baseScaleY * 0.86;
    } else if (!grounded && Math.abs(vy) > 180) {
      // Subtle vertical stretch at higher air speeds
      targetScaleX = baseScaleX * 0.95;
      targetScaleY = baseScaleY * 1.05;
    }

    player.setScale(
      Phaser.Math.Linear(player.scaleX, targetScaleX, Math.min(1, dt * 18)),
      Phaser.Math.Linear(player.scaleY, targetScaleY, Math.min(1, dt * 18))
    );
  });

  return player;
}
