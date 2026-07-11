const screens = [...document.querySelectorAll('.screen')];
const numberStage = document.querySelector('#number-stage');
const placeGrid = document.querySelector('#place-grid');
const questionBubble = document.querySelector('#question-bubble');
const changedBubble = document.querySelector('#changed-bubble');
const appleStage = document.querySelector('#apple-stage');
const addOneButton = document.querySelector('#add-one');
const addTenButton = document.querySelector('#add-ten');
const resetCountButton = document.querySelector('#reset-count');
const numberTable = document.querySelector('#number-table');
const downButton = document.querySelector('#down-button');
const problemElement = document.querySelector('#problem');
const answerElement = document.querySelector('#answer');
const readingProblemElement = document.querySelector('#reading-problem');
const readingAnswerElement = document.querySelector('#reading-answer');

let count = 0;
let changedPlace = null;
let bubbleTimer = null;
let testStart = 0;
let nextKind = 'carry';
let previousProblem = null;
let readingProblem = null;
let previousReadingProblem = null;

const hardStarts = [109, 129, 199, 229, 309, 399];
const readingProblems = [109, 119, 190, 209, 219, 290, 309, 319, 390, 909, 919, 990];

function showScreen(id) {
  screens.forEach((screen) => screen.classList.toggle('is-active', screen.id === id));
  if (id === 'order-screen') numberTable.scrollTop = 0;
  if (id === 'test-screen') makeNormalProblem();
  if (id === 'reading-test-screen') makeReadingProblem();
}

document.querySelectorAll('[data-screen]').forEach((button) => {
  button.addEventListener('click', () => showScreen(button.dataset.screen));
});

document.querySelectorAll('[data-back]').forEach((button) => {
  button.addEventListener('click', () => showScreen('menu-screen'));
});

function digitReading(digit, place, number) {
  if (number === 0) return 'ぜろ';
  if (digit === 0) return '';

  if (place === 0) return ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'][digit];
  if (place === 1) return digit === 1 ? 'じゅう' : `${['', '', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'][digit]}じゅう`;
  if (place === 2) {
    const hundreds = ['', 'ひゃく', 'にひゃく', 'さんびゃく', 'よんひゃく', 'ごひゃく', 'ろっぴゃく', 'ななひゃく', 'はっぴゃく', 'きゅうひゃく'];
    return hundreds[digit];
  }
  if (place === 3) return digit === 1 ? 'せん' : '';
  return '';
}

function changedPlaceFor(previous, next) {
  if (next <= previous) return null;
  const previousDigits = String(previous).padStart(4, '0');
  const nextDigits = String(next).padStart(4, '0');
  for (let i = 0; i < 4; i += 1) {
    if (Number(nextDigits[i]) > Number(previousDigits[i])) return 3 - i;
  }
  return null;
}

function renderNumber() {
  const digits = String(count).split('');
  placeGrid.replaceChildren();
  digits.forEach((digitCharacter, index) => {
    const place = digits.length - index - 1;
    const placeElement = document.createElement('div');
    placeElement.className = 'place';
    placeElement.dataset.place = String(place);
    const digit = document.createElement('div');
    digit.className = 'digit';
    digit.textContent = digitCharacter;
    const reading = document.createElement('div');
    reading.className = 'reading';
    reading.textContent = digitReading(Number(digitCharacter), place, count);
    placeElement.append(digit, reading);
    placeGrid.append(placeElement);
  });

  questionBubble.classList.toggle('is-visible', count < 1000 && count % 10 === 9 && changedPlace === null);
  changedBubble.classList.toggle('is-visible', changedPlace !== null);
  positionBubble(questionBubble, 0);
  if (changedPlace !== null) positionBubble(changedBubble, changedPlace);
}

function positionBubble(bubble, place) {
  const target = placeGrid.querySelector(`[data-place="${place}"]`) || placeGrid.lastElementChild;
  if (!target) return;
  const stageRect = numberStage.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  bubble.style.left = `${targetRect.left - stageRect.left + targetRect.width / 2}px`;
}

function renderApples() {
  appleStage.replaceChildren();
  const boxes = Math.floor(count / 100);
  const baskets = Math.floor((count % 100) / 10);
  const loose = count % 10;

  for (let i = 0; i < boxes; i += 1) {
    const box = document.createElement('div');
    box.className = 'box';
    box.textContent = 'りんご100こ';
    appleStage.append(box);
  }
  for (let i = 0; i < baskets; i += 1) {
    const basket = document.createElement('div');
    basket.className = 'basket';
    basket.setAttribute('aria-label', 'りんご10こ');
    for (let j = 0; j < 10; j += 1) {
      const apple = document.createElement('span');
      apple.className = 'mini-apple';
      apple.textContent = '🍎';
      basket.append(apple);
    }
    appleStage.append(basket);
  }
  for (let i = 0; i < loose; i += 1) {
    const apple = document.createElement('span');
    apple.className = 'loose-apple';
    apple.textContent = '🍎';
    appleStage.append(apple);
  }
  appleStage.setAttribute('aria-label', `りんご ${count}こ`);
}

function updateCount(amount) {
  const previous = count;
  count = Math.min(1000, count + amount);
  const crossedOnePlace = amount === 1 && previous % 10 === 9;
  changedPlace = amount === 10 || crossedOnePlace ? changedPlaceFor(previous, count) : null;
  window.clearTimeout(bubbleTimer);
  renderNumber();
  renderApples();
  addOneButton.disabled = count >= 1000;
  addTenButton.disabled = count > 990;
  if (changedPlace !== null) {
    bubbleTimer = window.setTimeout(() => {
      changedPlace = null;
      renderNumber();
    }, 1800);
  }
}

addOneButton.addEventListener('click', () => updateCount(1));
addTenButton.addEventListener('click', () => updateCount(10));
resetCountButton.addEventListener('click', () => {
  window.clearTimeout(bubbleTimer);
  count = 0;
  changedPlace = null;
  renderNumber();
  renderApples();
  addOneButton.disabled = false;
  addTenButton.disabled = false;
});
window.addEventListener('resize', renderNumber);

function buildNumberTable() {
  const fragment = document.createDocumentFragment();
  for (let row = 0; row < 100; row += 1) {
    const rowElement = document.createElement('div');
    rowElement.className = 'number-row';
    for (let column = 0; column < 10; column += 1) {
      const cell = document.createElement('div');
      cell.className = 'number-cell';
      cell.textContent = String(row * 10 + column);
      rowElement.append(cell);
    }
    fragment.append(rowElement);
  }
  numberTable.append(fragment);
}

downButton.addEventListener('click', () => {
  const row = numberTable.querySelector('.number-row');
  if (!row) return;
  numberTable.scrollBy({ top: row.getBoundingClientRect().height, behavior: 'smooth' });
});

function randomFrom(values) {
  return values[Math.floor(Math.random() * values.length)];
}

function pickDifferent(values) {
  const available = values.filter((value) => value !== previousProblem);
  return randomFrom(available.length ? available : values);
}

function setProblem(start) {
  testStart = start;
  previousProblem = start;
  problemElement.textContent = `${start}から1ふえると？`;
  answerElement.textContent = '';
}

function makeNormalProblem() {
  let starts;
  if (nextKind === 'carry') {
    starts = Array.from({ length: 10 }, (_, index) => index * 10 + 9);
    nextKind = 'plain';
  } else {
    starts = Array.from({ length: 89 }, (_, index) => index + 10).filter((value) => value % 10 !== 9);
    nextKind = 'carry';
  }
  setProblem(pickDifferent(starts));
}

document.querySelector('#show-answer').addEventListener('click', () => {
  answerElement.textContent = String(testStart + 1);
});

document.querySelector('#next-problem').addEventListener('click', makeNormalProblem);
document.querySelector('#hard-problem').addEventListener('click', () => setProblem(pickDifferent(hardStarts)));

function renderReadingAnswer() {
  const digits = String(readingProblem).split('');
  readingAnswerElement.replaceChildren();
  const readingGrid = document.createElement('div');
  readingGrid.className = 'reading-answer-grid';
  digits.forEach((digitCharacter, index) => {
    const place = digits.length - index - 1;
    const item = document.createElement('div');
    item.className = 'reading-answer-item';
    const digit = document.createElement('div');
    digit.className = 'reading-answer-digit';
    digit.textContent = digitCharacter;
    const reading = document.createElement('div');
    reading.className = 'reading-answer-reading';
    reading.textContent = digitReading(Number(digitCharacter), place, readingProblem);
    item.append(digit, reading);
    readingGrid.append(item);
  });
  readingAnswerElement.append(readingGrid);
}

function setReadingProblem(number) {
  readingProblem = number;
  previousReadingProblem = number;
  readingProblemElement.textContent = String(number);
  readingAnswerElement.replaceChildren();
}

function makeReadingProblem() {
  const available = readingProblems.filter((value) => value !== previousReadingProblem);
  setReadingProblem(randomFrom(available.length ? available : readingProblems));
}

document.querySelector('#show-reading-answer').addEventListener('click', renderReadingAnswer);
document.querySelector('#next-reading-problem').addEventListener('click', makeReadingProblem);

buildNumberTable();
renderNumber();
renderApples();
makeNormalProblem();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js'));
}
