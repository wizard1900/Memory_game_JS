import { Game } from "./game.js";

const LEVELS = {
  easy: 90,
  medium: 60,
  hard: 30,
};

const values = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];

const container = document.querySelector('.container');
const levelSelect = document.getElementById('level');

let game = null;

function startGame(level) {

  if (game) {
    game.root.remove(); // удаляем старую игру
  }
  game = new Game(values, level, LEVELS, {
    onGameStart: () => {
      levelSelect.disabled = true;
    },
    onGameFinish: () => {
      levelSelect.disabled = false;
    }
  });

  container.append(game.root);
  game.start();

}

// стартовая игра
startGame(levelSelect.value);

// смена уровня
levelSelect.addEventListener('change', () => {
  startGame(levelSelect.value);
});
