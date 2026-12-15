export function createPlayer(scene, x, y) {
  const key = 'crunch-hero';
  const W = 32;
  const H = 40;
  const frameNames = ['idle0', 'idle1', 'run0', 'run1', 'jump0', 'jump1', 'fall'];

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
      const isJump0 = pose === 'jump' && index === 4;
      const isJump1 = pose === 'jump' && index === 5;
      const jumping = isJump0 || isJump1;
      const falling = pose === 'fall';

      // Animation offsets
      const bob = isIdle && index === 1 ? 1 : 0;
      const runStep = running ? (index % 2 === 0 ? -1 : 1) : 0;
      const jumpKick = isJump1 ? -2 : 0;
      const tailWave = index % 2 === 0 ? 0 : 1;

      // 1. Katana strapped diagonally on the back
      p(7, 13 + bob, 2, 2, gold);     // Hilt pommel
      p(8, 15 + bob, 3, 3, metal);    // Crossguard
      p(10, 18 + bob, 3, 3, outline); // Scabbard
      p(12, 21 + bob, 3, 3, outline);
      p(14, 24 + bob, 3, 4, outline);

      // 2. Flowing Headband Tails (behind head, blowing in the wind)
      const tailY = 9 + bob + (jumping ? (isJump0 ? 1 : -1) : falling ? -2 : 0);
      p(3, tailY, 5, 3, outline);
      p(4, tailY + 1, 4, 1, scarf);
      p(1, tailY + 1 + tailWave, 4, 3, outline);
      p(1, tailY + 2 + tailWave, 3, 1, scarfHi);

      // 3. Legs & Ninja Tabi Boots (Chibi compact proportions)
      if (running) {
        // Dynamic running stride
        p(11 + runStep, 29, 4, 6, outline);
        p(12 + runStep, 30, 2, 4, suitDark);
        p(11 + runStep, 34, 5, 3, white); // Tabi socks

        p(18 - runStep, 28, 4, 6, outline);
        p(19 - runStep, 29, 2, 4, suitDark);
        p(18 - runStep, 33, 5, 3, white);
      } else if (jumping) {
        // Animated jump kick: front leg tucks up, back leg kicks out
        p(10, 28 + jumpKick, 4, 5, outline);
        p(11, 29 + jumpKick, 2, 3, suitDark);
        p(10, 32 + jumpKick, 5, 3, white);

        p(19, 29 - jumpKick, 4, 5, outline);
        p(20, 30 - jumpKick, 2, 3, suitDark);
        p(20, 33 - jumpKick, 5, 3, white);

        // Little wind puff under feet on jump1
        if (isJump1) {
          p(12, 37, 8, 2, white);
          p(14, 36, 4, 1, metal);
        }
      } else if (falling) {
        // Dangling legs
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

      // 5. Arms (Classic "Naruto Run" trail when running!)
      if (running) {
        // Both arms trailing backward
        p(4, 21 + runStep, 7, 4, outline);
        p(5, 22 + runStep, 5, 2, suitMid);
        p(3, 22 + runStep, 2, 2, skin); // Tiny hand
      } else if (jumping) {
        // Arms raised upward with subtle lift on jump1
        const armLift = isJump1 ? -1 : 0;
        p(7, 15 + armLift, 4, 6, outline);
        p(8, 16 + armLift, 2, 4, suitMid);
        p(22, 15 + armLift, 4, 6, outline);
        p(23, 16 + armLift, 2, 4, suitMid);
      } else if (falling) {
        // Arms flailing out
        p(5, 18, 5, 4, outline);
        p(6, 19, 3, 2, suitMid);
        p(23, 18, 5, 4, outline);
        p(24, 19, 3, 2, suitMid);
      } else {
        // Cute resting arms
        p(8, 20 + bob, 3, 7, outline);
        p(9, 21 + bob, 1, 5, suitMid);
        p(22, 20 + bob, 3, 7, outline);
        p(23, 21 + bob, 1, 5, suitMid);
      }

      // 6. Big Rounded Kawaii Head (Hood + Face Opening)
      const hy = 3 + bob + (isJump1 ? -1 : 0);
      // Rounded silhouette (stepped corners remove the boxy robot look)
      p(9, hy, 15, 17, outline);
      p(7, hy + 2, 19, 13, outline);
      p(6, hy + 4, 21, 9, outline);

      // Hood fill
      p(9, hy + 1, 15, 15, suitDark);
      p(7, hy + 3, 19, 11, suitDark);
      p(10, hy + 2, 12, 3, suitMid); // Top hood highlight

      // Spiky cute hair tufts peeking out top
      p(11, hy - 2, 3, 3, outline);
      p(15, hy - 3, 4, 4, outline);
      p(12, hy - 1, 2, 2, suitMid);
      p(16, hy - 2, 2, 3, suitMid);

      // Face skin cutout (shifted slightly right for 3/4 platformer look)
      p(11, hy + 6, 13, 8, skin);
      p(10, hy + 7, 15, 6, skin);

      // 7. Crimson Ninja Headband & Metal Forehead Plate
      p(7, hy + 4, 19, 3, scarf);
      p(9, hy + 4, 14, 1, scarfHi);
      p(16, hy + 4, 6, 3, metal);
      p(17, hy + 5, 4, 1, white);

      // 8. Kawaii Eyes & Blush
      if (falling) {
        // Cute panicked "> <" eyes when falling!
        p(13, hy + 8, 2, 1, eye);
        p(14, hy + 9, 2, 1, eye);
        p(13, hy + 10, 2, 1, eye);

        p(21, hy + 8, 2, 1, eye);
        p(20, hy + 9, 2, 1, eye);
        p(21, hy + 10, 2, 1, eye);
      } else {
        // Big expressive eyes with white anime sparkles
        // Left eye
        p(13, hy + 8, 3, 4, eye);
        p(14, hy + 8, 1, 2, white);
        // Right eye
        p(20, hy + 8, 3, 4, eye);
        p(21, hy + 8, 1, 2, white);
      }

      // Rosy kawaii cheeks
      p(11, hy + 11, 2, 1, blush);
      p(23, hy + 11, 2, 1, blush);

      // Lower Ninja Face Mask (covers chin/mouth)
      p(10, hy + 12, 15, 3, suitDark);
      p(11, hy + 12, 13, 1, suitMid);

      ctx.restore();
    };

    drawFrame(0, 'idle');
    drawFrame(1, 'idle');
    drawFrame(2, 'run');
    drawFrame(3, 'run');
    drawFrame(4, 'jump');
    drawFrame(5, 'jump');
    drawFrame(6, 'fall');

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
    ['crunch-jump', ['jump0', 'jump1'], 8],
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
        repeat: name === 'crunch-fall' ? 0 : -1
      });
    }
  });

  const player = scene.physics.add.sprite(x, y, key, 'idle0');

  player.setDisplaySize(58, 72);
  player.setCollideWorldBounds(false);
  player.setBounce(0.04);
  player.body.setSize(16, 28);
  player.body.setOffset(9, 9);
  player.setDepth(10);

  player.anims.play('crunch-idle');

  // Change animation automatically + flip sprite based on direction
  scene.events.on('update', () => {
    if (!player.active || !player.body) return;

    const vx = player.body.velocity.x;
    const vy = player.body.velocity.y;
    const grounded =
      player.body.blocked.down || player.body.touching.down;

    // Flip sprite horizontally to face movement direction
    if (vx < -10) {
      player.setFlipX(true);
    } else if (vx > 10) {
      player.setFlipX(false);
    }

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
