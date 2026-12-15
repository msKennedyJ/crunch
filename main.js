
import { createPlayer } from './js/player.js';
import { createPlatforms } from './js/platforms.js';
import { createEnergy } from './js/energy.js';
import { createLevel } from './js/level.js';

class CrunchScene extends Phaser.Scene {
  constructor() {
    super('CrunchScene');
  }

  create() {
    // World setup
    this.physics.world.setBounds(0, 0, 960, 3000);
    this.cameras.main.setBounds(0, 0, 960, 3000);
    this.cameras.main.setBackgroundColor('#83d8ee');

    this.drawBackground();
    this.createBreeze();

    // Level and player
    //this.level = createLevel(this);
    this.platforms = createPlatforms(this);
    this.player = createPlayer(this, 470, 2750);

    this.physics.add.collider(this.player, this.platforms);

    // Camera
    this.cameras.main.startFollow(
      this.player,
      true,
      0.08,
      0.08
    );
    this.cameras.main.setDeadzone(180, 110);

    // Controls
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('A,D,W,SPACE,R');

    // Double jump counter
    this.player.jumpCount = 0;
    this.player.maxJumps = 2;

    // Energy
    this.energy = createEnergy(this);

    // Checkpoint: starting position
    this.cameras.main.startFollow(
      this.player,
      true,
      0.08,
      0.08
    );
this.cameras.main.setDeadzone(180, 110);

    // Game state
    this.message = null;
    this.gameFinished = false;
    this.gameOverOverlay = null;

    // Checkpoint detection
    this.physics.add.overlap(
      this.player,
      this.platforms,
      (player, platform) => {
        if (
          platform.isCheckpoint &&
          !platform.reached &&
          player.body.blocked.down
        ) {
          platform.reached = true;

          this.checkpoint = {
            x: platform.x,
            y: platform.y - 55
          };

          this.showMessage(
            'CHECKPOINT!',
            'Your progress is saved. Keep climbing!',
            1500
          );
        }
      }
    );
    
createBreeze() {
  // Create a tiny pixel particle texture.
  if (!this.textures.exists('breeze-particle')) {
    const graphics = this.make.graphics({ x: 0, y: 0, add: false });

    graphics.fillStyle(0xc5ef91);
    graphics.fillRect(0, 0, 4, 3);

    graphics.generateTexture('breeze-particle', 4, 3);
    graphics.destroy();
  }

  // Occasionally release little drifting particles.
  this.breezeTimer = this.time.addEvent({
    delay: 350,
    loop: true,
    callback: () => {
      const view = this.cameras.main.worldView;

      const x = view.x - 15;
      const y = view.y + Math.random() * view.height;

      const particle = this.add.image(
        x,
        y,
        'breeze-particle'
      );

      particle.setAlpha(0.2 + Math.random() * 0.5);
      particle.setDepth(-2);

      const distance = 100 + Math.random() * 180;

      this.tweens.add({
        targets: particle,
        x: x + distance,
        y: y - 10 - Math.random() * 20,
        alpha: 0,
        duration: 3000 + Math.random() * 2500,
        ease: 'Sine.easeInOut',
        onComplete: () => particle.destroy()
      });
    }
  });
}

    this.showMessage(
      'THE CRUNCH',
      'Reach the summit! Move with ← → and jump twice with SPACE.',
      2200
    );

    this.events.on('energy-empty', () => {
      this.energyEmpty();
    });
  }

  update(time, delta) {
    if (this.gameFinished) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.R)) {
        this.scene.restart();
      }
      return;
    }

    // Energy pause
    if (this.energy.paused) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.R)) {
        this.energy.refillForPrototype();
      }
      return;
    }

    // Movement controls
    const left =
      this.cursors.left.isDown ||
      this.keys.A.isDown;

    const right =
      this.cursors.right.isDown ||
      this.keys.D.isDown;

    const jump =
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.space) ||
      Phaser.Input.Keyboard.JustDown(this.keys.W) ||
      Phaser.Input.Keyboard.JustDown(this.keys.SPACE);

    const speed = 245;

    this.player.setVelocityX(
      left ? -speed : right ? speed : 0
    );

    // Keep player inside the horizontal level boundaries
    this.player.x = Phaser.Math.Clamp(
      this.player.x,
      24,
      936
    );

    // Reset jumps when the player lands
    if (this.player.body.blocked.down) {
      this.player.jumpCount = 0;
    }

    // Double jump
    if (
      jump &&
      this.player.jumpCount < this.player.maxJumps
    ) {
      this.player.setVelocityY(-590);
      this.player.jumpCount++;

      this.energy.spend(2.5);
    }

    // Energy drains while moving
    if (left || right) {
      this.energy.spend(delta * 0.0025);
    }

    // Character facing direction
    if (left) {
      this.player.setFlipX(true);
    } else if (right) {
      this.player.setFlipX(false);
    }

    // Summit reached
    if (this.player.y < 40) {
      this.gameFinished = true;

      this.showMessage(
        'SUMMIT REACHED!',
        'You climbed the Grasslands! Press R to play again.',
        0
      );

      this.physics.pause();
      this.energy.paused = true;
      return;
    }

    // Falling detection
    if (this.player.y > 3100) {
      this.respawnAtCheckpoint();
      return;
    }

    this.energy.updateHud();
  }

  respawnAtCheckpoint() {
    // Temporarily disable movement and physics
    this.player.setVelocity(0, 0);

    // Return to saved checkpoint
    this.player.setPosition(
      this.checkpoint.x,
      this.checkpoint.y
    );

    // Reset double jump
    this.player.jumpCount = 0;

    // Clear any remaining downward movement
    this.player.setVelocityY(0);

    // Ensure the camera follows the player
    this.cameras.main.stopFollow();
    this.cameras.main.startFollow(
      this.player,
      true,
      0.08,
      0.08
    );

    this.showMessage(
      'WHOOPS!',
      'You fell! Back to your last checkpoint.',
      1500
    );
  }

  energyEmpty() {
    this.showMessage(
      'OUT OF ENERGY!',
      'Press R to restore energy and keep climbing.',
      0
    );
  }

  showMessage(title, subtitle, duration = 1600) {
    if (this.message) {
      this.message.destroy();
    }

    const panel = this.add
      .container(480, 300)
      .setScrollFactor(0)
      .setDepth(100);

    const bg = this.add.rectangle(
      0, 0, 590, 116,
      0x102b35,
      0.94
    ).setStrokeStyle(4, 0xd7e8d3);

    const heading = this.add.text(
      0, -22, title,
      {
        fontFamily: 'monospace',
        fontSize: '25px',
        color: '#42e0ad',
        align: 'center',
        fontStyle: 'bold'
      }
    ).setOrigin(0.5);

    const detail = this.add.text(
      0, 22, subtitle,
      {
        fontFamily: 'sans-serif',
        fontSize: '17px',
        color: '#f7f4df',
        align: 'center',
        wordWrap: { width: 530 }
      }
    ).setOrigin(0.5);

    panel.add([bg, heading, detail]);

    this.message = panel;

    if (duration > 0) {
      this.time.delayedCall(duration, () => {
        if (this.message === panel) {
          panel.destroy();
          this.message = null;
        }
      });
    }
  }

  
drawBackground() {
  const g = this.add.graphics();

  // Soft sky gradient
  g.fillGradientStyle(
    0x72c9ed,
    0x72c9ed,
    0xc5edcf,
    0xc5edcf,
    1
  );

  g.fillRect(0, 0, 960, 3000);

  // Sun
  g.fillStyle(0xffe99a, 0.9);
  g.fillCircle(790, 180, 65);

  g.fillStyle(0xfff4c2, 0.45);
  g.fillCircle(790, 180, 82);

  // Distant clouds
  for (let y = 130; y < 3000; y += 480) {
    const cloudX = 120 + (y % 3) * 260;

    g.fillStyle(0xffffff, 0.65);
    g.fillEllipse(cloudX, y, 110, 25);
    g.fillEllipse(cloudX + 25, y - 12, 65, 32);
    g.fillEllipse(cloudX + 55, y, 85, 22);
  }

  // Distant mountain silhouettes
  for (let y = 250; y < 3000; y += 480) {
    g.fillStyle(0x83c9b0, 0.35);

    g.fillTriangle(
      0, y + 180,
      230, y - 70,
      460, y + 180
    );

    g.fillTriangle(
      400, y + 180,
      680, y - 90,
      960, y + 180
    );

    // Snow-free sunlit mountain faces
    g.fillStyle(0xb5e2bb, 0.35);

    g.fillTriangle(
      230, y - 70,
      180, y + 35,
      290, y + 35
    );
  }

  // Distant forest trees
  for (let y = 330; y < 3000; y += 420) {
    for (let x = 35; x < 960; x += 115) {
      const treeX = x + ((y / 420) % 2) * 35;

      // Trunk
      g.fillStyle(0x648b68, 0.45);
      g.fillRect(treeX - 4, y + 90, 9, 65);

      // Tree canopy
      g.fillStyle(0x579e78, 0.4);
      g.fillTriangle(
        treeX - 38, y + 105,
        treeX, y + 5,
        treeX + 38, y + 105
      );

      g.fillStyle(0x80c58a, 0.35);
      g.fillTriangle(
        treeX - 27, y + 72,
        treeX, y + 10,
        treeX + 27, y + 72
      );
    }
  }

  // Small distant bushes
  for (let y = 390; y < 3000; y += 420) {
    for (let x = 70; x < 960; x += 190) {
      g.fillStyle(0x438c63, 0.35);
      g.fillEllipse(x, y + 155, 65, 28);
      g.fillEllipse(x + 18, y + 146, 42, 28);
    }
  }

  g.setDepth(-10);
}

// Phaser game configuration
const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: 960,
  height: 600,

  backgroundColor: '#83d8ee',

  pixelArt: true,
  roundPixels: true,

  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 1050 },
      debug: false
    }
  },

  scene: [CrunchScene],

  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  }
};

new Phaser.Game(config);
