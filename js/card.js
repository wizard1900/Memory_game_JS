export class Card {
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
    this.isSuccess = true;
    this.element.classList.remove('card--open');
    this.element.classList.add('card--success');
  }
}
