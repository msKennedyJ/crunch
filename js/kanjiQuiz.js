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
    this.elements = [];
    this.isOpen = false;
    this.currentQuestion = null;
    this.onComplete = null;
    this.usedIndices = new Set();
    this.pendingTimers = [];
    this.keydownHandler = null;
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

  trackElement(obj) {
    if (!obj) return obj;
    if (obj.setScrollFactor) obj.setScrollFactor(0);
    this.elements.push(obj);
    return obj;
  }

  open(onComplete) {
    this.close();
    this.isOpen = true;
    this.onComplete = onComplete;
    this.currentQuestion = this.pickNextQuestion();

    const cx = this.worldWidth / 2;
    const cy = this.worldHeight / 2;

    // Dimmed backdrop (non-interactive so it never blocks button hit boxes)
    const backdrop = this.trackElement(
      this.scene.add
        .rectangle(cx, cy, this.worldWidth, this.worldHeight, 0x09171e, 0.72)
        .setDepth(300)
    );

    // Quiz card
    const cardW = 560;
    const cardH = 390;
    const card = this.trackElement(
      this.scene.add
        .rectangle(cx, cy, cardW, cardH, 0x102b35, 0.98)
        .setStrokeStyle(4, 0x42e0ad)
        .setDepth(301)
    );

    const header = this.trackElement(
      this.scene.add
        .text(cx, cy - 155, 'OUT OF ENERGY — KANJI CHALLENGE', {
          fontFamily: 'monospace',
          fontSize: '20px',
          color: '#ffe066',
          fontStyle: 'bold'
        })
        .setOrigin(0.5)
        .setDepth(302)
    );

    const prompt = this.trackElement(
      this.scene.add
        .text(cx, cy - 122, 'What does this Kanji character mean?', {
          fontFamily: 'sans-serif',
          fontSize: '16px',
          color: '#d7e8d3'
        })
        .setOrigin(0.5)
        .setDepth(302)
    );

    const kanjiBox = this.trackElement(
      this.scene.add
        .rectangle(cx, cy - 62, 108, 86, 0x183c4a, 1)
        .setStrokeStyle(3, 0xd7e8d3)
        .setDepth(302)
    );

    const kanjiGlyph = this.trackElement(
      this.scene.add
        .text(cx, cy - 65, this.currentQuestion.kanji, {
          fontFamily: 'sans-serif',
          fontSize: '52px',
          color: '#ffffff',
          fontStyle: 'bold'
        })
        .setOrigin(0.5)
        .setDepth(303)
    );

    const readingText = this.trackElement(
      this.scene.add
        .text(cx, cy - 8, `Reading: ${this.currentQuestion.reading}`, {
          fontFamily: 'monospace',
          fontSize: '14px',
          color: '#9ef7ee'
        })
        .setOrigin(0.5)
        .setDepth(302)
    );

    const feedbackText = this.trackElement(
      this.scene.add
        .text(cx, cy + 166, 'Click an answer or press keys 1–4', {
          fontFamily: 'sans-serif',
          fontSize: '14px',
          color: '#a8c7c2'
        })
        .setOrigin(0.5)
        .setDepth(302)
    );

    const buttonCoords = [
      [cx - 130, cy + 52],
      [cx + 130, cy + 52],
      [cx - 130, cy + 114],
      [cx + 130, cy + 114]
    ];

    const optionButtons = [];

    this.currentQuestion.options.forEach((optionLabel, idx) => {
      const [bx, by] = buttonCoords[idx];
      const bw = 230;
      const bh = 46;

      const btnBg = this.trackElement(
        this.scene.add
          .rectangle(bx, by, bw, bh, 0x1a4654, 1)
          .setStrokeStyle(2, 0x67b8c9)
          .setDepth(304)
          .setInteractive({ useHandCursor: true })
      );

      const btnText = this.trackElement(
        this.scene.add
          .text(bx, by, `${idx + 1}. ${optionLabel}`, {
            fontFamily: 'monospace',
            fontSize: '16px',
            color: '#f7f4df',
            fontStyle: 'bold'
          })
          .setOrigin(0.5)
          .setDepth(305)
      );

      optionButtons.push(btnBg);

      btnBg.on('pointerover', () => {
        if (!this.isOpen) return;
        btnBg.setFillStyle(0x255f70, 1);
        btnBg.setStrokeStyle(2, 0x42e0ad);
      });

      btnBg.on('pointerout', () => {
        if (!this.isOpen) return;
        btnBg.setFillStyle(0x1a4654, 1);
        btnBg.setStrokeStyle(2, 0x67b8c9);
      });

      btnBg.on('pointerdown', () => {
        this.handleAnswer(idx, btnBg, feedbackText, optionButtons);
      });
    });

    this.keydownHandler = (event) => {
      if (!this.isOpen) return;
      const idx = ['1', '2', '3', '4'].indexOf(event.key);
      if (idx !== -1) {
        this.handleAnswer(idx, optionButtons[idx] || null, feedbackText, optionButtons);
      }
    };

    if (this.scene.input && this.scene.input.keyboard) {
      this.scene.input.keyboard.on('keydown', this.keydownHandler);
    }
  }

  handleAnswer(selectedIndex, btnBg, feedbackText, optionButtons = []) {
    if (!this.isOpen || !this.currentQuestion) return;

    const isCorrect = selectedIndex === this.currentQuestion.correctIndex;

    if (isCorrect) {
      this.isOpen = false;
      optionButtons.forEach((b) => b && b.disableInteractive && b.disableInteractive());

      if (btnBg) {
        btnBg.setFillStyle(0x237a4b, 1);
        btnBg.setStrokeStyle(2, 0xa9f06e);
      }
      feedbackText.setColor('#a9f06e');
      feedbackText.setText('Correct! Energy restored!');

      const timer = this.scene.time.delayedCall(550, () => {
        const cb = this.onComplete;
        this.close();
        if (cb) cb(true);
      });
      this.pendingTimers.push(timer);
    } else {
      if (btnBg) {
        btnBg.setFillStyle(0x8c2d38, 1);
        btnBg.setStrokeStyle(2, 0xff858d);
      }
      feedbackText.setColor('#ff858d');
      feedbackText.setText(
        `Not quite! "${this.currentQuestion.kanji}" (${this.currentQuestion.reading}) = ${this.currentQuestion.meaning}. Next question...`
      );

      const timer = this.scene.time.delayedCall(1200, () => {
        if (!this.isOpen) return;
        const cb = this.onComplete;
        this.open(cb);
      });
      this.pendingTimers.push(timer);
    }
  }

  close() {
    this.isOpen = false;
    this.currentQuestion = null;

    this.pendingTimers.forEach((timer) => {
      if (timer && timer.remove) timer.remove(false);
    });
    this.pendingTimers = [];

    if (this.keydownHandler && this.scene && this.scene.input && this.scene.input.keyboard) {
      this.scene.input.keyboard.off('keydown', this.keydownHandler);
    }
    this.keydownHandler = null;

    this.elements.forEach((obj) => {
      if (obj && obj.destroy) obj.destroy();
    });
    this.elements = [];
  }
}
