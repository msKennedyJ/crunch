import { createPlayer } from './js/player.js';
import { createPlatforms } from './js/platforms.js';
import { createEnergy } from './js/energy.js';

const WORLD_WIDTH = 960;
const WORLD_HEIGHT = 3000;
const START_X = 470;
const START_Y = 2750;

class CrunchScene extends Phaser.Scene {
  constructor() {
    super('CrunchScene');
  }

  create() {
    // World & camera setup
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.setBackgroundColor('#6bc5eb');

    // Background and atmosphere
    this.drawBackground();
    this.createClouds();
    this.createBreeze();

    // Platforms and player
    this.platforms = createPlatforms(this);
    this.ensureStartingPlatform();

    this.player = createPlayer(this, START_X, START_Y);
    this.physics.add.collider(this.player, this.platforms);

    // Camera (set deadzone before startFollow so initial framing is immediate)
    this.cameras.main.setDeadzone(180, 110);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.centerOn(START_X, START_Y - 80);

    // Controls
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('A,D,W,SPACE,R');

    // Double jump
    this.player.jumpCount = 0;
    this.player.maxJumps = 2;

    // Energy
    this.energy = createEnergy(this);

    // Starting checkpoint
    this.checkpoint = {
      x: START_X,
      y: START_Y
    };

    // Game state
    this.message = null;
    this.gameFinished = false;

    // Checkpoint detection
    this.physics.add.overlap(
      this.player,
      this.platforms,
      (player, platform) => {
        const onGround = player.body.blocked.down || player.body.touching.down;
        if (platform.isCheckpoint && !platform.reached && onGround) {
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

    // Welcome message
    this.showMessage(
      'THE CRUNCH',
      'Reach the summit! Move with LEFT and RIGHT and jump twice with SPACE.',
      2200
    );

    // Listen for energy running out
    this.events.on('energy-empty', () => {
      this.energyEmpty();
    });
  }

  // Guarantees a solid starting platform beneath the player if platforms.js omits it
  ensureStartingPlatform() {
    if (!this.platforms) return;

    const children = this.platforms.getChildren ? this.platforms.getChildren() : [];
    const expectedFloorY = START_Y + 42;

    const hasFloorUnderStart = children.some((plat) => {
      const dx = Math.abs(plat.x - START_X);
      const dy = Math.abs(plat.y - expectedFloorY);
      return dx < 140 && dy < 70;
    });

    if (!hasFloorUnderStart) {
      const floor = this.add.rectangle(START_X, expectedFloorY, 240, 28, 0x3b8c5e);
      this.physics.add.existing(floor, true);
      if (this.platforms.add) {
        this.platforms.add(floor);
      }
    }
  }

  // --------------------------------------------------
  // SKY, SUN & GROUNDED BASE
  // --------------------------------------------------

  drawBackground() {
    const g = this.add.graphics();

    // Smooth vertical sky gradient: crisp high sky at top -> soft daytime blue -> warm horizon near base
    g.fillGradientStyle(
      0x4da8da,
      0x4da8da,
      0xd9f2e6,
      0xd9f2e6,
      1
    );
    g.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Sun near upper-right sky
    g.fillStyle(0xfff4c2, 0.35);
    g.fillCircle(780, 220, 95);
    g.fillStyle(0xffe785, 0.9);
    g.fillCircle(780, 220, 62);

    // Distant mountains ONLY near the lower base (y ~ 2450..2850), not floating in mid-sky
    const baseY = 2780;

    g.fillStyle(0x7ec4b2, 0.45);
    g.fillTriangle(0, baseY, 240, baseY - 290, 520, baseY);
    g.fillTriangle(420, baseY, 730, baseY - 330, 960, baseY);

    // Grassy base strip at the bottom of the climb
    g.fillStyle(0x58a878, 0.85);
    g.fillRect(0, baseY - 12, WORLD_WIDTH, WORLD_HEIGHT - baseY + 12);

    g.fillStyle(0x3f8a60, 0.95);
    g.fillRect(0, baseY + 18, WORLD_WIDTH, WORLD_HEIGHT - baseY - 18);

    g.setDepth(-10);
  }

  // --------------------------------------------------
  // LAYERED SKY CLOUDS
  // --------------------------------------------------

  createClouds() {
    if (!this.textures.exists('sky-cloud')) {
      const cg = this.make.graphics({ x: 0, y: 0, add: false });

      // Soft shadow base
      cg.fillStyle(0xdbeff7, 0.9);
      cg.fillEllipse(76, 34, 136, 26);

      // Puffy cloud puffs
      cg.fillStyle(0xffffff, 0.95);
      cg.fillEllipse(42, 28, 56, 28);
      cg.fillEllipse(76, 22, 72, 38);
      cg.fillEllipse(112, 29, 54, 26);

      cg.generateTexture('sky-cloud', 152, 54);
      cg.destroy();
    }

    // Populate clouds throughout the sky climb with gentle parallax & drift
    for (let y = 140; y < 2650; y += 260) {
      const rowIndex = Math.floor(y / 260);
      const x = 90 + ((rowIndex * 290 + (y % 5) * 70) % 720);
      const scale = 0.75 + (rowIndex % 3) * 0.22;

      const cloud = this.add.image(x, y, 'sky-cloud');
      cloud.setScale(scale);
      cloud.setAlpha(0.72 + (rowIndex % 2) * 0.15);
      cloud.setScrollFactor(0.92, 1); // Subtle depth parallax
      cloud.setDepth(-6);

      // Slow horizontal drift
      this.tweens.add({
        targets: cloud,
        x: Phaser.Math.Clamp(x + (rowIndex % 2 === 0 ? 36 : -36), 40, WORLD_WIDTH - 40),
        duration: 6000 + (rowIndex % 4) * 1500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
  }

  // --------------------------------------------------
  // BREEZE PARTICLES
  // --------------------------------------------------

  createBreeze() {
    if (!this.textures.exists('breeze-particle')) {
      const graphics = this.make.graphics({
        x: 0,
        y: 0,
        add: false
      });

      graphics.fillStyle(0xffffff);
      graphics.fillRect(0, 0, 4, 3);

      graphics.generateTexture('breeze-particle', 4, 3);
      graphics.destroy();
    }

    this.breezeTimer = this.time.addEvent({
      delay: 350,
      loop: true,

      callback: () => {
        const view = this.cameras.main.worldView;

        const x = view.x - 15;
        const y = view.y + Math.random() * view.height;

        const particle = this.add.image(x, y, 'breeze-particle');
        particle.setAlpha(0.25 + Math.random() * 0.45);
        particle.setDepth(-2);

        const distance = 100 + Math.random() * 180;

        this.tweens.add({
          targets: particle,
          x: x + distance,
          y: y - 10 - Math.random() * 20,
          alpha: 0,
          duration: 3000 + Math.random() * 2500,
          ease: 'Sine.easeInOut',
          onComplete: () => {
            particle.destroy();
          }
        });
      }
    });
  }

  // --------------------------------------------------
  // GAME UPDATE
  // --------------------------------------------------

  update(time, delta) {
    if (this.gameFinished) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.R)) {
        this.scene.restart();
      }
      return;
    }

    if (this.energy.paused) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.R)) {
        this.energy.refillForPrototype();
      }
      return;
    }

    const left = this.cursors.left.isDown || this.keys.A.isDown;
    const right = this.cursors.right.isDown || this.keys.D.isDown;
    const jump =
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.space) ||
      Phaser.Input.Keyboard.JustDown(this.keys.W) ||
      Phaser.Input.Keyboard.JustDown(this.keys.SPACE);

    const speed = 245;

    this.player.setVelocityX(left ? -speed : right ? speed : 0);

    this.player.x = Phaser.Math.Clamp(this.player.x, 24, WORLD_WIDTH - 24);

    const grounded = this.player.body.blocked.down || this.player.body.touching.down;

    if (grounded) {
      this.player.jumpCount = 0;
    }

    if (jump && this.player.jumpCount < this.player.maxJumps) {
      this.player.setVelocityY(-590);
      this.player.jumpCount++;
      this.energy.spend(2.5);
    }

    if (left || right) {
      this.energy.spend(delta * 0.0025);
    }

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

  // --------------------------------------------------
  // CHECKPOINT RESPAWN
  // --------------------------------------------------

  respawnAtCheckpoint() {
    this.player.setVelocity(0, 0);
    this.player.setPosition(this.checkpoint.x, this.checkpoint.y);
    this.player.jumpCount = 0;
    this.player.setVelocityY(0);

    this.cameras.main.stopFollow();
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);

    this.showMessage(
      'WHOOPS!',
      'You fell! Back to your last checkpoint.',
      1500
    );
  }

  // --------------------------------------------------
  // ENERGY EMPTY
  // --------------------------------------------------

  energyEmpty() {
    this.showMessage(
      'OUT OF ENERGY!',
      'Press R to restore energy and keep climbing.',
      0
    );
  }

  // --------------------------------------------------
  // MESSAGE DISPLAY
  // --------------------------------------------------

  showMessage(title, subtitle, duration = 1600) {
    if (this.message) {
      this.message.destroy();
    }

    const panel = this.add
      .container(480, 300)
      .setScrollFactor(0)
      .setDepth(100);

    const bg = this.add
      .rectangle(0, 0, 590, 116, 0x102b35, 0.94)
      .setStrokeStyle(4, 0xd7e8d3);

    const heading = this.add
      .text(0, -22, title, {
        fontFamily: 'monospace',
        fontSize: '25px',
        color: '#42e0ad',
        align: 'center',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    const detail = this.add
      .text(0, 22, subtitle, {
        fontFamily: 'sans-serif',
        fontSize: '17px',
        color: '#f7f4df',
        align: 'center',
        wordWrap: {
          width: 530
        }
      })
      .setOrigin(0.5);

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
}

// --------------------------------------------------
// PHASER CONFIGURATION
// --------------------------------------------------

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: 960,
  height: 600,
  backgroundColor: '#6bc5eb',
  pixelArt: true,
  roundPixels: true,
  physics: {
    default: 'arcade',
    arcade: {
      gravity: {
        y: 1050
      },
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
