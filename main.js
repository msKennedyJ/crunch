import { createPlayer } from './js/player.js';
import {
  createPlatforms,
  spawnPlatformsUpTo,
  updatePlatforms,
  createSpringsGroup,
  maybeAttachSpring,
  syncSpringsWithPlatforms,
  createStarsGroup,
  maybeAttachStar,
  updateStars
} from './js/platforms.js';
import { createEnergy } from './js/energy.js';
import { KanjiEnergyQuiz } from './js/kanjiQuiz.js';
import { SoundEffects } from './js/sound.js';

const WORLD_WIDTH = 1152;
const INITIAL_TOP_Y = -4000;
const WORLD_BOTTOM_Y = 3000;
const START_X = 576;
const START_Y = 2750;

class CrunchScene extends Phaser.Scene {
  constructor() {
    super('CrunchScene');
  }

  create() {
    this.worldTopY = INITIAL_TOP_Y;
    this.highestAltitude = 0;
    this.starCount = 0;
    this.sfx = new SoundEffects();

    // Wider physics & camera bounds; top expands automatically as you climb
    this.physics.world.setBounds(
      0,
      this.worldTopY,
      WORLD_WIDTH,
      WORLD_BOTTOM_Y - this.worldTopY
    );
    this.cameras.main.setBounds(
      0,
      this.worldTopY,
      WORLD_WIDTH,
      WORLD_BOTTOM_Y - this.worldTopY
    );
    this.cameras.main.setBackgroundColor('#6bc5eb');

    // Background and atmosphere
    this.drawBackground();
    this.createClouds();
    this.createBreeze();

    // Platforms, springs, stars, and player
    this.springs = createSpringsGroup(this);
    this.stars = createStarsGroup(this);
    this.platforms = createPlatforms(this);
    this.attachPropsToExistingPlatforms();

    this.player = createPlayer(this, START_X, START_Y);
    this.physics.add.collider(this.player, this.platforms);

    // Spring pad launch overlap
    this.physics.add.overlap(this.player, this.springs, (player, spring) => {
      if (!spring.active || spring.cooldown > 0) return;

      spring.cooldown = 0.25;
      player.setVelocityY(-840);
      player.jumpCount = 1; // Allow a mid-air double jump after a spring launch
      this.sfx.spring();

      this.tweens.add({
        targets: spring,
        scaleY: { from: 0.65, to: 1.15 },
        yoyo: true,
        duration: 110,
        ease: 'Quad.easeOut',
        onComplete: () => {
          if (spring.active) {
            spring.setScale(1, 1);
            spring.refreshBody();
          }
        }
      });
    });

    // Collectible star pickup overlap
    this.physics.add.overlap(this.player, this.stars, (player, star) => {
      if (!star.active) return;

      star.disableBody(true, true);
      this.starCount++;
      this.sfx.star();

      // Small energy bonus on star pickup
      if (this.energy && typeof this.energy.value === 'number') {
        this.energy.value = Math.min(100, this.energy.value + 6);
        this.energy.updateHud();
      }

      if (this.starsText) {
        this.starsText.setText(`STARS: ${this.starCount}`);
      }
    });

    // Frame both the player and the bottom floor clearly on frame 1
    this.cameras.main.setDeadzone(240, 130);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.centerOn(START_X, START_Y + 40);

    // Controls
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('A,D,W,SPACE,R');

    // Double jump
    this.player.jumpCount = 0;
    this.player.maxJumps = 2;

    // Energy & Kanji Quiz
    this.energy = createEnergy(this);
    this.kanjiQuiz = new KanjiEnergyQuiz(
      this,
      WORLD_WIDTH,
      this.scale.height || 680
    );

    // Altitude, Best & Stars HUD (top-right, fixed to camera)
    this.createAltitudeHud();

    // Starting checkpoint & game state
    this.checkpoint = {
      x: START_X,
      y: START_Y
    };
    this.message = null;
    this.gameFinished = false;

    // Checkpoint & fragile platform detection (registered after collider)
    this.physics.add.overlap(
      this.player,
      this.platforms,
      (player, platform) => {
        if (!platform.active || !platform.body || !platform.body.enable) return;

        const feetNearTop =
          player.body.blocked.down ||
          player.body.touching.down ||
          (Math.abs(player.body.bottom - platform.body.top) <= 8 &&
            player.body.velocity.y >= -20);

        if (feetNearTop && platform.kind === 'fragile' && !platform.triggered) {
          platform.triggered = true;
          platform.fragileTimer = 0;
        }

        if (platform.isCheckpoint && !platform.reached && feetNearTop) {
          platform.reached = true;
          this.sfx.checkpoint();

          this.checkpoint = {
            x: platform.x,
            y: platform.y - 55
          };

          if (platform.checkpointBanner) {
            platform.checkpointBanner.setScale(1.15);
          }

          this.showMessage(
            'CHECKPOINT!',
            'Progress saved! Keep climbing higher.',
            1500
          );
        }
      }
    );

    // Welcome message
    this.showMessage(
      'ENDLESS CRUNCH',
      'Climb as high as you can! Collect stars, use springs, and watch fragile ledges.',
      2200
    );

    // Listen for energy running out
    this.events.on('energy-empty', () => {
      this.energyEmpty();
    });
  }

  attachPropsToExistingPlatforms() {
    if (!this.platforms) return;
    this.platforms.getChildren().forEach((plat) => {
      if (plat.kind !== 'ground' && !plat.hasPropsChecked) {
        plat.hasPropsChecked = true;
        if (this.springs) {
          maybeAttachSpring(this, this.springs, plat);
        }
        if (this.stars) {
          maybeAttachStar(this, this.stars, plat);
        }
      }
    });
  }

  createAltitudeHud() {
    this.altitudeHud = this.add
      .container(WORLD_WIDTH - 24, 24)
      .setScrollFactor(0)
      .setDepth(90);

    const hudBg = this.add
      .rectangle(0, 0, 196, 88, 0x102b35, 0.88)
      .setOrigin(1, 0)
      .setStrokeStyle(3, 0xd7e8d3);

    this.altitudeText = this.add
      .text(-16, 8, 'ALT: 0m', {
        fontFamily: 'monospace',
        fontSize: '19px',
        color: '#42e0ad',
        fontStyle: 'bold'
      })
      .setOrigin(1, 0);

    this.bestAltitudeText = this.add
      .text(-16, 33, 'BEST: 0m', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#ffe066'
      })
      .setOrigin(1, 0);

    this.starsText = this.add
      .text(-16, 55, 'STARS: 0', {
        fontFamily: 'monospace',
        fontSize: '15px',
        color: '#fff099',
        fontStyle: 'bold'
      })
      .setOrigin(1, 0);

    this.altitudeHud.add([
      hudBg,
      this.altitudeText,
      this.bestAltitudeText,
      this.starsText
    ]);
  }

  // --------------------------------------------------
  // SKY, SUN & GROUNDED BASE
  // --------------------------------------------------

  drawBackground() {
    const g = this.add.graphics();
    const totalHeight = WORLD_BOTTOM_Y - this.worldTopY;

    // Smooth sky gradient across the entire vertical span
    g.fillGradientStyle(
      0x2f7ec2,
      0x2f7ec2,
      0xd9f2e6,
      0xd9f2e6,
      1
    );
    g.fillRect(0, this.worldTopY, WORLD_WIDTH, totalHeight);

    // Sun near upper-right of starting view
    g.fillStyle(0xfff4c2, 0.35);
    g.fillCircle(940, 2420, 95);
    g.fillStyle(0xffe785, 0.9);
    g.fillCircle(940, 2420, 62);

    // Distant mountains & grass base anchored at bottom of world
    const baseY = 2780;

    g.fillStyle(0x7ec4b2, 0.45);
    g.fillTriangle(0, baseY, 280, baseY - 290, 600, baseY);
    g.fillTriangle(480, baseY, 860, baseY - 330, WORLD_WIDTH, baseY);

    g.fillStyle(0x58a878, 0.85);
    g.fillRect(0, baseY - 12, WORLD_WIDTH, WORLD_BOTTOM_Y - baseY + 12);

    g.fillStyle(0x3f8a60, 0.95);
    g.fillRect(0, baseY + 18, WORLD_WIDTH, WORLD_BOTTOM_Y - baseY - 18);

    g.setDepth(-10);
  }

  // --------------------------------------------------
  // LAYERED SKY CLOUDS
  // --------------------------------------------------

  createClouds() {
    if (!this.textures.exists('sky-cloud')) {
      const cg = this.make.graphics({ x: 0, y: 0, add: false });

      cg.fillStyle(0xdbeff7, 0.9);
      cg.fillEllipse(76, 34, 136, 26);

      cg.fillStyle(0xffffff, 0.95);
      cg.fillEllipse(42, 28, 56, 28);
      cg.fillEllipse(76, 22, 72, 38);
      cg.fillEllipse(112, 29, 54, 26);

      cg.generateTexture('sky-cloud', 152, 54);
      cg.destroy();
    }

    for (let y = 2650; y > this.worldTopY + 200; y -= 260) {
      const rowIndex = Math.abs(Math.floor(y / 260));
      const x =
        110 + ((rowIndex * 310 + (Math.abs(y) % 5) * 80) % (WORLD_WIDTH - 220));
      const scale = 0.78 + (rowIndex % 3) * 0.22;

      const cloud = this.add.image(x, y, 'sky-cloud');
      cloud.setScale(scale);
      cloud.setAlpha(0.72 + (rowIndex % 2) * 0.15);
      cloud.setScrollFactor(0.94, 1);
      cloud.setDepth(-6);

      this.tweens.add({
        targets: cloud,
        x: Phaser.Math.Clamp(
          x + (rowIndex % 2 === 0 ? 40 : -40),
          60,
          WORLD_WIDTH - 60
        ),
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

        const distance = 120 + Math.random() * 200;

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
    if (this.kanjiQuiz && this.kanjiQuiz.isOpen) {
      if (this.player && this.player.body) {
        this.player.setVelocityX(0);
      }
      return;
    }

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

    // Update moving and fragile platforms + springs + stars
    updatePlatforms(this, this.platforms, time, delta, this.player);
    syncSpringsWithPlatforms(this.springs, delta);
    updateStars(this.stars, time);

    // Generate more platforms ahead of the player infinitely
    const generateAheadY = this.player.y - 1400;
    if (generateAheadY < this.platforms.highestGeneratedY) {
      spawnPlatformsUpTo(this, this.platforms, generateAheadY);
      this.attachPropsToExistingPlatforms();
    }

    // Expand world & camera ceiling smoothly when approaching the top bound
    if (this.player.y < this.worldTopY + 1200) {
      this.worldTopY -= 3000;
      this.physics.world.setBounds(
        0,
        this.worldTopY,
        WORLD_WIDTH,
        WORLD_BOTTOM_Y - this.worldTopY
      );
      this.cameras.main.setBounds(
        0,
        this.worldTopY,
        WORLD_WIDTH,
        WORLD_BOTTOM_Y - this.worldTopY
      );
    }

    const left = this.cursors.left.isDown || this.keys.A.isDown;
    const right = this.cursors.right.isDown || this.keys.D.isDown;
    const jump =
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.space) ||
      Phaser.Input.Keyboard.JustDown(this.keys.W) ||
      Phaser.Input.Keyboard.JustDown(this.keys.SPACE);

    const speed = 255;

    this.player.setVelocityX(left ? -speed : right ? speed : 0);
    this.player.x = Phaser.Math.Clamp(this.player.x, 24, WORLD_WIDTH - 24);

    const grounded =
      this.player.body.blocked.down || this.player.body.touching.down;

    if (grounded) {
      this.player.jumpCount = 0;
    }

    if (jump && this.player.jumpCount < this.player.maxJumps) {
      const isSecondJump = this.player.jumpCount === 1;
      this.player.setVelocityY(-595);
      this.player.jumpCount++;
      this.energy.spend(2.5);
      this.sfx.jump(isSecondJump);
    }

    if (left || right) {
      this.energy.spend(delta * 0.0025);
    }

    if (left) {
      this.player.setFlipX(true);
    } else if (right) {
      this.player.setFlipX(false);
    }

    // Track highest climb (25px = 1m)
    const currentMeters = Math.max(
      0,
      Math.floor((START_Y - this.player.y) / 25)
    );
    if (currentMeters > this.highestAltitude) {
      this.highestAltitude = currentMeters;
    }

    if (this.altitudeText && this.bestAltitudeText) {
      this.altitudeText.setText(`ALT: ${currentMeters}m`);
      this.bestAltitudeText.setText(`BEST: ${this.highestAltitude}m`);
    }

    // Respawn if falling well below current checkpoint or bottom of world
    const fallLimitY = Math.max(3100, this.checkpoint.y + 950);
    if (this.player.y > fallLimitY) {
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
      `You fell! Back to your checkpoint (${this.highestAltitude}m best).`,
      1500
    );
  }

  // --------------------------------------------------
  // ENERGY EMPTY
  // --------------------------------------------------

  energyEmpty() {
    if (this.kanjiQuiz && this.kanjiQuiz.isOpen) return;

    if (this.player && this.player.body) {
      this.player.setVelocity(0, 0);
    }

    this.kanjiQuiz.open((answeredCorrectly) => {
      if (answeredCorrectly) {
        this.sfx.quizCorrect();
        this.energy.refillForPrototype();
        this.physics.resume();
        this.showMessage(
          'ENERGY RESTORED!',
          'Great Kanji knowledge! Back to the climb.',
          1300
        );
      }
    });
  }

  // --------------------------------------------------
  // MESSAGE DISPLAY
  // --------------------------------------------------

  showMessage(title, subtitle, duration = 1600) {
    if (this.message) {
      this.message.destroy();
    }

    const panel = this.add
      .container(WORLD_WIDTH / 2, 320)
      .setScrollFactor(0)
      .setDepth(100);

    const bg = this.add
      .rectangle(0, 0, 640, 116, 0x102b35, 0.94)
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
          width: 580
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
  width: 1152,
  height: 680,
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
