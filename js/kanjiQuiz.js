const KANJI_QUESTIONS = [
  {
    kanji: '山',
    reading: 'yama',
    meaning: 'Mountain',
    options: ['Mountain', 'River', 'Fire', 'Tree'],
    correctIndex: 0
  },
  {
    kanji: '川',
    reading: 'kawa',
    meaning: 'River',
    options: ['Sky', 'River', 'Stone', 'Wind'],
    correctIndex: 1
  },
  {
    kanji: '火',
    reading: 'hi',
    meaning: 'Fire',
    options: ['Water', 'Moon', 'Fire', 'Earth'],
    correctIndex: 2
  },
  {
    kanji: '水',
    reading: 'mizu',
    meaning: 'Water',
    options: ['Water', 'Sun', 'Gold', 'Bird'],
    correctIndex: 0
  },
  {
    kanji: '木',
    reading: 'ki',
    meaning: 'Tree',
    options: ['Star', 'Rain', 'Tree', 'Cloud'],
    correctIndex: 2
  },
  {
    kanji: '空',
    reading: 'sora',
    meaning: 'Sky',
    options: ['Sky', 'Sword', 'Flower', 'Night'],
    correctIndex: 0
  },
  {
    kanji: '風',
    reading: 'kaze',
    meaning: 'Wind',
    options: ['Snow', 'Wind', 'Leaf', 'Light'],
    correctIndex: 1
  },
  {
    kanji: '月',
    reading: 'tsuki',
    meaning: 'Moon',
    options: ['Rock', 'Path', 'Moon', 'Spirit'],
    correctIndex: 2
  }
];

export class KanjiEnergyQuiz {
  constructor(scene, worldWidth, worldHeight) {
    this.scene = scene;
    this.worldWidth = worldWidth;
    this.worldHeight = worldHeight;
    this.container = null;
    this.isOpen = false;
    this.currentQuestion = null;
    this.onComplete = null;
    this.usedIndices = new Set();

    this.keyListeners = [];
  }

  pickNextQuestion() {
    if (this.usedIndices.size >= KANJI_QUESTIONS.length) {
      this.usedIndices.clear();
    }

    const available = [];
    for (let i = 0; i < KANJI_QUESTIONS.length; i++) {
      if (!this.usedIndices.has(i)) {
        available.push(i);
      }
    }

    const chosenIdx = available[Math.floor(Math.random() * available.length)];
    this.usedIndices.add(chosenIdx);
    return KANJI_QUESTIONS[chosenIdx];
  }

  open(onComplete) {
    this.close();
    this.isOpen = true;
    this.onComplete = onComplete;
    this.currentQuestion = this.pickNextQuestion();

    const cx = this.worldWidth / 2;
    const cy = this.worldHeight / 2;

    const root = this.scene.add
      .container(0, 0)
      .setScrollFactor(0)
      .setDepth(200);

    // Dimmed backdrop
    const backdrop = this.scene.add
      .rectangle(cx, cy, this.worldWidth, this.worldHeight, 0x09171e, 0.72)
      .setInteractive();

    // Quiz card
    const cardW = 560;
    const cardH = 390;
    const card = this.scene.add
      .rectangle(cx, cy, cardW, cardH, 0x102b35, 0.98)
      .setStrokeStyle(4, 0x42e0ad);

    const header = this.scene.add
      .text(cx, cy - 155, 'OUT OF ENERGY — KANJI CHALLENGE', {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#ffe066',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    const prompt = this.scene.add
      .text(cx, cy - 122, 'What does this Kanji character mean?', {
        fontFamily: 'sans-serif',
        fontSize: '16px',
        color: '#d7e8d3'
      })
      .setOrigin(0.5);

    // Large Kanji character display
    const kanjiBox = this.scene.add
      .rectangle(cx, cy - 62, 108, 86, 0x183c4a, 1)
      .setStrokeStyle(3, 0xd7e8d3);

    const kanjiGlyph = this.scene.add
      .text(cx, cy - 65, this.currentQuestion.kanji, {
        fontFamily: 'sans-serif',
        fontSize: '52px',
        color: '#ffffff',
        fontStyle: 'bold'
      })
      .setOrigin(0.5);

    const readingText = this.scene.add
      .text(cx, cy - 8, `Reading: ${this.currentQuestion.reading}`, {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#9ef7ee'
      })
      .setOrigin(0.5);

    const feedbackText = this.scene.add
      .text(cx, cy + 166, 'Click an answer or press keys 1–4', {
        fontFamily: 'sans-serif',
        fontSize: '14px',
        color: '#a8c7c2'
      })
      .setOrigin(0.5);

    root.add([
      backdrop,
      card,
      header,
      prompt,
      kanjiBox,
      kanjiGlyph,
      readingText,
      feedbackText
    ]);

    // 2x2 option buttons
    const buttonCoords = [
      [cx - 130, cy + 52],
      [cx + 130, cy + 52],
      [cx - 130, cy + 114],
      [cx + 130, cy + 114]
    ];

    this.currentQuestion.options.forEach((optionLabel, idx) => {
      const [bx, by] = buttonCoords[idx];
      const bw = 230;
      const bh = 46;

      const btnBg = this.scene.add
        .rectangle(bx, by, bw, bh, 0x1a4654, 1)
        .setStrokeStyle(2, 0x67b8c9)
        .setInteractive({ useHandCursor: true });

      const btnText = this.scene.add
        .text(bx, by, `${idx + 1}. ${optionLabel}`, {
          fontFamily: 'monospace',
          fontSize: '16px',
          color: '#f7f4df',
          fontStyle: 'bold'
        })
        .setOrigin(0.5);

      btnBg.on('pointerover', () => {
        btnBg.setFillStyle(0x255f70, 1);
        btnBg.setStrokeStyle(2, 0x42e0ad);
      });

      btnBg.on('pointerout', () => {
        btnBg.setFillStyle(0x1a4654, 1);
        btnBg.setStrokeStyle(2, 0x67b8c9);
      });

      btnBg.on('pointerdown', () => {
        this.handleAnswer(idx, btnBg, feedbackText);
      });

      root.add([btnBg, btnText]);
    });

    // Number key 1-4 support
    const numKeys = ['ONE', 'TWO', 'THREE', 'FOUR'];
    numKeys.forEach((kName, idx) => {
      const listener = () => {
        if (!this.isOpen) return;
        this.handleAnswer(idx, null, feedbackText);
      };
      this.scene.input.keyboard.on(`keydown-${kName}`, listener);
      this.keyListeners.push({ event: `keydown-${kName}`, fn: listener });
    });

    this.container = root;
  }

  handleAnswer(selectedIndex, btnBg, feedbackText) {
    if (!this.isOpen || !this.currentQuestion) return;

    const isCorrect = selectedIndex === this.currentQuestion.correctIndex;

    if (isCorrect) {
      this.isOpen = false;
      if (btnBg) {
        btnBg.setFillStyle(0x237a4b, 1);
        btnBg.setStrokeStyle(2, 0xa9f06e);
      }
      feedbackText.setColor('#a9f06e');
      feedbackText.setText('Correct! Energy restored!');

      this.scene.time.delayedCall(550, () => {
        const cb = this.onComplete;
        this.close();
        if (cb) cb(true);
      });
    } else {
      if (btnBg) {
        btnBg.setFillStyle(0x8c2d38, 1);
        btnBg.setStrokeStyle(2, 0xff858d);
      }
      feedbackText.setColor('#ff858d');
      feedbackText.setText(
        `Not quite! "${this.currentQuestion.kanji}" (${this.currentQuestion.reading}) = ${this.currentQuestion.meaning}. Next question...`
      );

      // Load a fresh question after a brief moment so the player can recover
      this.scene.time.delayedCall(1200, () => {
        if (!this.isOpen) return;
        const cb = this.onComplete;
        this.open(cb);
      });
    }
  }

  close() {
    this.isOpen = false;
    this.currentQuestion = null;

    this.keyListeners.forEach(({ event, fn }) => {
      this.scene.input.keyboard.off(event, fn);
    });
    this.keyListeners = [];

    if (this.container) {
      this.container.destroy();
      this.container = null;
    }
  }
}
