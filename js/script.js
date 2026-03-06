
class Card {
  constructor(value, onClick) {
    this.value = value;
    this.isOpen = false;
    this.isSuccess = false;
    this.onClick = onClick;
    this.element = this.createElement();
  }

  createElement() {
    const el = document.createElement('div');
    el.classList.add('card');
    el.textContent = '';
    el.addEventListener('click', () => {
      this.onClick(this);
    });
    return el;
  }

  open() {
    this.isOpen = true;
    this.element.textContent = this.value;
    this.element.classList.add('card--open');
  }

  close() {
    this.isOpen = false;
    this.element.textContent = '';
    this.element.classList.remove('card--open');
  }

  success() {
    console.log('success');
    this.isSuccess = true;
    this.element.classList.remove('card--open');
    this.element.classList.add('card--success');
  }
}

let arrOpenCards = [];

function checkMatch() {
  if (arrOpenCards.length == 2) {
    if (arrOpenCards[0].value === arrOpenCards[1].value) {
      arrOpenCards[0].success();
      arrOpenCards[1].success();
      arrOpenCards = [];
      return;
    }
    else
      setTimeout(() => {
        arrOpenCards[0].close();
        arrOpenCards[1].close();
        arrOpenCards = [];
      }, 600);
  }
}

const values = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

shuffle(values);

const cardClick = (card) => {
  if (card.isOpen || card.isSuccess || arrOpenCards.length > 1) return
  else
    card.open();
  arrOpenCards.push(card);
  if (arrOpenCards.length > 1) checkMatch()
}

const cardsContainer = document.createElement('div');
cardsContainer.classList.add('cards-wrapper');

for (let i = 0; i < values.length; i++) {
  cardsContainer.append(new Card(values[i], cardClick).element);
}

document.querySelector('h1').insertAdjacentElement("afterend", cardsContainer);
