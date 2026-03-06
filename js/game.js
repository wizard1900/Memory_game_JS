import { Card } from "./card.js";
import { shuffle } from "./utils.js";

export class Game {
  constructor(values, level, levelsConfig, callbacks = {}) {
    this.values = values;
    this.level = level;
    this.levelsConfig = levelsConfig;

    this.timeLimit = this.levelsConfig[this.level];
    this.timeLeft = this.timeLimit;
    this.timerId = null;
    this.isTimerStarted = false;
    this.isFinished = false;
    this.moves = 0;

    this.root = document.createElement('div');
    this.root.classList.add('game');
    this.container = document.createElement('div');
    this.container.classList.add('cards-wrapper');
    this.root.append(this.container);
    this.arrOpenCards = [];
    this.lock = false;
    this.createTimerUI();
    this.onGameStart = callbacks.onGameStart;
    this.onGameFinish = callbacks.onGameFinish;
  }

  createTimerUI() {
    this.timerEl = document.createElement('div');
    this.timerEl.classList.add('timer');
    this.updateTimerUI();

    this.root.prepend(this.timerEl);
  }

  updateTimerUI() {
    this.timerEl.textContent = `Время: ${this.timeLeft} сек`;
  }

  startTimer() {
    if (this.isTimerStarted) return;

    this.isTimerStarted = true;
    this.onGameStart?.();
    this.timerId = setInterval(() => {
      this.timeLeft--;
      if (this.timeLeft < 11) this.timerEl.classList.add('timer-active');
      this.updateTimerUI();

      if (this.timeLeft <= 0) {
        clearInterval(this.timerId);
        this.finishGame(false);
      }

    }, 1000);
  }

  start() {
    this.container.innerHTML = '';   // (4) очистка поля при старте
    this.arrOpenCards = [];
    shuffle(this.values);
    for (let i = 0; i < this.values.length; i++) {
      this.container.append(new Card(this.values[i], this.handleCardClick).element);
    }
  }

  checkMatch() {
    if (this.arrOpenCards.length !== 2) return;

    const [c1, c2] = this.arrOpenCards;

    if (c1.value === c2.value) {
      c1.success();
      c2.success();
      this.arrOpenCards = [];

      if (this.checkWin()) {
        this.finishGame(true);
      }
    } else {
      this.lock = true;
      setTimeout(() => {
        c1.close();
        c2.close();
        this.arrOpenCards = [];
        this.lock = false;
      }, 600);
    }
  }

  handleCardClick = (card) => {
    if (this.isFinished) return;

    if (!this.isTimerStarted) {

      this.startTimer();
    }

    if (card.isOpen || card.isSuccess || this.lock) return;

    card.open();
    this.arrOpenCards.push(card);

    if (this.arrOpenCards.length === 2) {
      this.moves++;
      this.checkMatch();
    }
  }

  checkWin() {
    return this.container.querySelectorAll('.card--success').length === this.values.length;
  }

  // Запись лучшего результата

  saveBestResult() {
    const BEST_RESULT_KEY = 'best_result';
    const currentResult = {
      time: this.timeLimit - this.timeLeft,
      moves: this.moves
    };

    const saved = localStorage.getItem(BEST_RESULT_KEY);
    if (!saved) {
      localStorage.setItem(BEST_RESULT_KEY, JSON.stringify(currentResult));
      return currentResult;
    }

    const best = JSON.parse(saved);

    const isBetter =
      currentResult.time < best.time ||
      (currentResult.time === best.time && currentResult.moves < best.moves);

    if (isBetter) {
      localStorage.setItem(BEST_RESULT_KEY, JSON.stringify(currentResult));
      return currentResult;
    }

    return best;
  }


  finishGame(isWin) {
    if (this.isFinished) return;
    this.isFinished = true;
    clearInterval(this.timerId);
    this.onGameFinish?.();
    let bestResult = null;
    if (isWin) {
      bestResult = this.saveBestResult();
    }
    this.showResult(isWin, bestResult);
  }

  restart() {
    clearInterval(this.timerId);

    // сброс состояния
    this.timeLeft = this.timeLimit;
    this.isTimerStarted = false;
    this.isFinished = false;
    this.moves = 0;
    this.lock = false;
    this.arrOpenCards = [];

    // сброс UI таймера
    this.timerEl.classList.remove('timer-active');
    this.updateTimerUI();

    // очистка UI
    this.root.querySelectorAll('.result').forEach(el => el.remove());
    this.root.querySelectorAll('.button').forEach(el => el.remove());

    // перезапуск игры
    this.start();
  }

  createRestartButton() {
    const button = document.createElement('button');
    button.classList.add('button');
    button.textContent = 'Сыграть ещё';
    button.addEventListener('click', () => {
      this.restart();
    });
    return button;
  }

  showResult(isWin, bestResult) {
    const resultEl = document.createElement('div');
    resultEl.classList.add('result');

    if (isWin) {
      resultEl.classList.add('result-win');
      resultEl.textContent =
        `Победа! 🎉 Ходы: ${this.moves}, Время: ${this.timeLimit - this.timeLeft} сек`;
      this.root.append(resultEl);


      if (isWin && bestResult) {
        const bestEl = document.createElement('div');
        bestEl.classList.add('result');
        bestEl.textContent =
          `Лучший результат — ${bestResult.time} сек, ${bestResult.moves} ходов`;
        this.root.append(bestEl);
      }
    }

    else {
      resultEl.textContent = 'Время вышло 😢 Вы проиграли';
      this.root.append(resultEl);
    }

    const restartButton = this.createRestartButton();
    this.root.append(restartButton);
  }
}

