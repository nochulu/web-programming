const SIZE = 12;
const MINES = 20;

const FLAG_SVG = '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="2" height="19" fill="#888"/><path d="M7 3 L20 8.5 L7 14 Z" fill="#d9363e"/></svg>';
const BOMB_SVG = '<svg viewBox="0 0 24 24"><circle cx="11" cy="14" r="7" fill="#222"/><rect x="9" y="4" width="5" height="4" rx="1" fill="#222"/><path d="M14 5 Q18 2 20 4" stroke="#222" stroke-width="1.5" fill="none"/><circle cx="8.5" cy="11.5" r="1.8" fill="#fff" opacity=".7"/></svg>';
const BOMB_WHITE_SVG = BOMB_SVG.replace(/#222/g, '#fff');

const boardEl = document.getElementById('board');
const msgEl = document.getElementById('msg');
const leftEl = document.getElementById('minesLeft');

let cells, mines, state, opened, firstMove, gameOver, cx, cy;
// state: 0 — закрыта, 1 — открыта, 2 — флажок

function init() {
  cells = [];
  mines = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
  state = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  opened = 0;
  firstMove = true;
  gameOver = false;
  cx = 0;
  cy = 0;
  msgEl.textContent = '';
  boardEl.innerHTML = '';

  for (let y = 0; y < SIZE; y++) {
    cells.push([]);
    for (let x = 0; x < SIZE; x++) {
      const el = document.createElement('div');
      el.className = 'cell';
      el.setAttribute('role', 'gridcell');
      el.addEventListener('click', () => { setCursor(x, y); openCell(x, y); });
      el.addEventListener('contextmenu', e => {
        e.preventDefault();
        setCursor(x, y);
        toggleFlag(x, y);
      });
      boardEl.appendChild(el);
      cells[y].push(el);
    }
  }
  setCursor(0, 0);
  updateCounter();
}

function setCursor(x, y) {
  cells[cy][cx].classList.remove('cursor');
  cx = x;
  cy = y;
  cells[cy][cx].classList.add('cursor');
}

function neighbors(x, y) {
  const res = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < SIZE && ny < SIZE) res.push([nx, ny]);
    }
  }
  return res;
}

// Мины расставляются после первого хода; первая ячейка и её соседи безопасны
function placeMines(sx, sy) {
  const forbidden = new Set([sx + ',' + sy, ...neighbors(sx, sy).map(([a, b]) => a + ',' + b)]);
  let placed = 0;
  while (placed < MINES) {
    const x = Math.floor(Math.random() * SIZE);
    const y = Math.floor(Math.random() * SIZE);
    if (mines[y][x] || forbidden.has(x + ',' + y)) continue;
    mines[y][x] = true;
    placed++;
  }
}

function countAround(x, y) {
  return neighbors(x, y).filter(([a, b]) => mines[b][a]).length;
}

function openCell(x, y) {
  if (gameOver || state[y][x] === 1) return;
  if (state[y][x] === 2) return; // помеченную ячейку случайно не открываем
  if (firstMove) { placeMines(x, y); firstMove = false; }
  if (mines[y][x]) return lose(x, y);

  const stack = [[x, y]];
  while (stack.length) {
    const [px, py] = stack.pop();
    if (state[py][px] === 1) continue;
    if (state[py][px] === 2) {
      cells[py][px].classList.remove('flag');
      cells[py][px].innerHTML = '';
    }
    state[py][px] = 1;
    opened++;
    const el = cells[py][px];
    el.classList.add('open');
    const n = countAround(px, py);
    if (n > 0) {
      el.textContent = n;
      el.classList.add('n' + n);
    } else {
      neighbors(px, py).forEach(([a, b]) => { if (state[b][a] !== 1) stack.push([a, b]); });
    }
  }
  updateCounter();
  if (opened === SIZE * SIZE - MINES) win();
}

function toggleFlag(x, y) {
  if (gameOver || state[y][x] === 1) return;
  const el = cells[y][x];
  if (state[y][x] === 2) {
    state[y][x] = 0;
    el.classList.remove('flag');
    el.innerHTML = '';
  } else {
    state[y][x] = 2;
    el.classList.add('flag');
    el.innerHTML = FLAG_SVG;
  }
  updateCounter();
}

function updateCounter() {
  let flags = 0;
  state.forEach(r => r.forEach(s => { if (s === 2) flags++; }));
  leftEl.textContent = MINES - flags;
}

function lose(bx, by) {
  gameOver = true;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const el = cells[y][x];
      if (mines[y][x] && state[y][x] !== 2) {
        el.classList.add('mine');
        el.innerHTML = BOMB_SVG;
      } else if (!mines[y][x] && state[y][x] === 2) {
        el.classList.add('wrong'); // флажок поставлен ошибочно
      }
    }
  }
  const boom = cells[by][bx];
  boom.classList.remove('mine');
  boom.classList.add('boom');
  boom.innerHTML = BOMB_WHITE_SVG;
  msgEl.textContent = 'Вы проиграли 💥';
}

function win() {
  gameOver = true;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (mines[y][x] && state[y][x] !== 2) {
        state[y][x] = 2;
        cells[y][x].classList.add('flag');
        cells[y][x].innerHTML = FLAG_SVG;
      }
    }
  }
  updateCounter();
  msgEl.textContent = 'Вы выиграли! 🎉';
}

document.addEventListener('keydown', e => {
  if (e.target.tagName === 'BUTTON') return;
  let nx = cx, ny = cy;
  switch (e.key) {
    case 'ArrowUp':    ny = Math.max(0, cy - 1); break;
    case 'ArrowDown':  ny = Math.min(SIZE - 1, cy + 1); break;
    case 'ArrowLeft':  nx = Math.max(0, cx - 1); break;
    case 'ArrowRight': nx = Math.min(SIZE - 1, cx + 1); break;
    case ' ':
    case 'Spacebar':
    case 'Enter':
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) toggleFlag(cx, cy);
      else openCell(cx, cy);
      return;
    default: return;
  }
  e.preventDefault();
  setCursor(nx, ny);
});

document.getElementById('restart').addEventListener('click', e => {
  e.currentTarget.blur();
  init();
});

init();