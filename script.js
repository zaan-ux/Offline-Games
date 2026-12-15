let load = 0;
const timer = setInterval(() => {
  load += 20;
  document.getElementById('sp-fill').style.width = load + '%';
  document.getElementById('sp-num').innerText = load + '%';
  if (load >= 100) {
    clearInterval(timer);
    document.getElementById('splash').style.display = 'none';
  }
}, 80);

function showScr(id) {
  document.querySelectorAll('.scr').forEach(s => s.classList.remove('act'));
  document.getElementById(id).classList.add('act');
}

function addCoins(n) {
  const el = document.getElementById('coins');
  el.innerText = parseInt(el.innerText) + n;
}

let current = 'bb';
let diff = 1;
const DIFFS = [
  { name: 'ЛЁГКИЙ', face: '🙂', color: '#2ecc71', left: '0px' },
  { name: 'СРЕДНИЙ', face: '😎', color: '#f39c12', left: '68px' },
  { name: 'СЛОЖНЫЙ', face: '😈', color: '#e74c3c', left: '138px' }
];
const INFO = {
  bb: { title: 'БЛОК БЛАСТ', bg: '#34233d', desc: 'Собирайте линии из блоков 8x8.' },
  meow: { title: 'МЯУДОКУ', bg: '#7b4e7e', desc: '1 кошка на цвет, строку и столбец. Кошки не касаются.' },
  num: { title: 'СОВПАДЕНИЕ ЧИСЕЛ', bg: '#0083b0', desc: 'Убирайте одинаковые числа или дающие в сумме 10.' },
  sudo: { title: 'СУДОКУ', bg: '#d35400', desc: 'Заполните сетку 9x9 цифрами от 1 до 9.' }
};

function openSetup(game) {
  current = game;
  document.getElementById('setup-title').innerText = INFO[game].title;
  document.getElementById('setup-desc').innerText = INFO[game].desc;
  document.getElementById('setup-bg').style.background = INFO[game].bg;
  showScr('scr-setup');
}

function toggleDiff() {
  diff = (diff + 1) % 3;
  const d = DIFFS[diff];
  document.getElementById('diff-name').innerText = d.name;
  document.getElementById('diff-name').style.color = d.color;
  document.getElementById('setup-face').innerText = d.face;
  document.getElementById('setup-face').style.background = d.color;
  document.getElementById('slider-knob').style.left = d.left;
  document.getElementById('slider-knob').style.background = d.color;
}

function startSelectedGame() {
  if (current === 'bb') { showScr('scr-bb'); initBB(); }
  if (current === 'meow') { showScr('scr-meow'); initMW(); }
  if (current === 'num') { showScr('scr-num'); initNM(); }
  if (current === 'sudo') { showScr('scr-sudo'); initSD(); }
}

/* 1. БЛОК БЛАСТ */
let bbGrid = [], bbHand = [], bbSel = 0, bbScore = 0, bbPrev = null, bbHint = null;
const SHAPES = [
  { c: '#2ecc71', m: [[1,1],[1,1]] },
  { c: '#3498db', m: [[1,1,1]] },
  { c: '#9b59b6', m: [[1],[1],[1]] },
  { c: '#f1c40f', m: [[1,0],[1,1]] },
  { c: '#e74c3c', m: [[1,1]] }
];

function initBB() {
  bbGrid = Array(8).fill().map(() => Array(8).fill(0));
  bbScore = 0; bbPrev = null; bbHint = null;
  document.getElementById('bb-mode').innerText = DIFFS[diff].name;
  document.getElementById('bb-score').innerText = 0;
  dealBB(); drawBB();
}

function dealBB() {
  bbHand = [0,1,2].map(() => JSON.parse(JSON.stringify(SHAPES[Math.random() * SHAPES.length | 0])));
  bbSel = 0; drawDock();
}

function drawDock() {
  const dock = document.getElementById('bb-dock');
  dock.innerHTML = '';
  bbHand.forEach((p, i) => {
    if (!p) return;
    const slot = document.createElement('div');
    slot.className = 'bb-slot' + (bbSel === i ? ' sel' : '');
    slot.onclick = () => { bbSel = i; bbHint = null; drawDock(); drawBB(); };
    const mg = document.createElement('div');
    mg.className = 'mini-g';
    mg.style.gridTemplateColumns = `repeat(${p.m[0].length}, 16px)`;
    p.m.forEach(r => r.forEach(v => {
      const c = document.createElement('div');
      c.className = 'mini-c';
      c.style.background = v ? p.c : 'transparent';
      mg.appendChild(c);
    }));
    slot.appendChild(mg);
    dock.appendChild(slot);
  });
}

function drawBB() {
  const board = document.getElementById('bb-board');
  board.innerHTML = '';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const cell = document.createElement('div');
      cell.className = 'bb-cell' + (bbHint && bbHint[0] === r && bbHint[1] === c ? ' hint' : '');
      if (bbGrid[r][c]) cell.style.background = bbGrid[r][c];
      cell.onclick = () => putBB(r, c);
      board.appendChild(cell);
    }
  }
}

function canPut(p, r, c) {
  for (let i = 0; i < p.m.length; i++)
    for (let j = 0; j < p.m[0].length; j++)
      if (p.m[i][j] && (r + i > 7 || c + j > 7 || bbGrid[r + i][c + j])) return false;
  return true;
}

function putBB(r, c) {
  const p = bbHand[bbSel];
  if (!p || !canPut(p, r, c)) return;
  bbPrev = { g: JSON.parse(JSON.stringify(bbGrid)), h: JSON.parse(JSON.stringify(bbHand)), s: bbScore };
  for (let i = 0; i < p.m.length; i++)
    for (let j = 0; j < p.m[0].length; j++)
      if (p.m[i][j]) bbGrid[r + i][c + j] = p.c;

  bbScore += 10; bbHand[bbSel] = null; bbSel = bbHand.findIndex(x => x); bbHint = null;
  let rs = [], cs = [];
  for (let i = 0; i < 8; i++) {
    if (bbGrid[i].every(v => v)) rs.push(i);
    if (bbGrid.every(row => row[i])) cs.push(i);
  }
  rs.forEach(i => bbGrid[i].fill(0));
  cs.forEach(i => bbGrid.forEach(row => row[i] = 0));
  if (rs.length || cs.length) { bbScore += (rs.length + cs.length) * 50; addCoins(5); }
  document.getElementById('bb-score').innerText = bbScore;
  if (bbHand.every(x => !x)) dealBB(); else drawDock();
  drawBB();
}

function undoBB() {
  if (!bbPrev) return;
  bbGrid = bbPrev.g; bbHand = bbPrev.h; bbScore = bbPrev.s;
  bbSel = bbHand.findIndex(x => x); bbPrev = null;
  document.getElementById('bb-score').innerText = bbScore;
  drawDock(); drawBB();
}

function rerollBB() { dealBB(); }
function hintBB() {
  const p = bbHand[bbSel];
  if (!p) return;
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++)
      if (canPut(p, r, c)) { bbHint = [r, c]; drawBB(); return; }
}

/* 2. МЯУДОКУ */
const ZONES = [[0,1,1,1,1,2],[0,0,1,1,2,2],[0,3,3,1,4,2],[3,3,5,4,4,2],[3,5,5,5,4,2],[3,5,5,4,4,2]];
const SOL_MW = [[0,0],[1,4],[2,1],[3,5],[4,2],[5,3]];
const COLORS = ['#f39c12','#3498db','#2ecc71','#9b59b6','#e74c3c','#1abc9c'];
let mwGrid = [], mwHist = [], mwLives = 3;

function initMW() {
  mwGrid = Array(6).fill().map(() => Array(6).fill(0));
  mwHist = []; mwLives = 3;
  document.getElementById('mw-lives').innerText = '❤️❤️❤️';
  drawMW();
}

function drawMW() {
  const b = document.getElementById('mw-board');
  b.innerHTML = '';
  let cats = 0;
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 6; c++) {
      const el = document.createElement('div');
      el.className = 'mw-cell';
      el.style.background = COLORS[ZONES[r][c]];
      if (mwGrid[r][c] === 1) el.innerText = '✖';
      if (mwGrid[r][c] === 2) { el.innerText = '🐱'; cats++; }
      el.onclick = () => {
        mwHist.push(JSON.parse(JSON.stringify(mwGrid)));
        mwGrid[r][c] = (mwGrid[r][c] + 1) % 3;
        drawMW();
      };
      b.appendChild(el);
    }
  }
  document.getElementById('mw-cnt').innerText = cats;
  if (cats === 6) {
    if (checkMW()) { addCoins(20); setTimeout(() => { alert('Победа! +20 ⚡'); initMW(); }, 100); }
    else {
      mwLives--;
      document.getElementById('mw-lives').innerText = '❤️'.repeat(Math.max(0, mwLives));
      if (mwLives <= 0) { alert('Жизни закончились!'); initMW(); }
    }
  }
}

function checkMW() {
  let a = [], z = new Set();
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 6; c++)
      if (mwGrid[r][c] === 2) { a.push([r, c]); z.add(ZONES[r][c]); }
  if (z.size !== 6) return false;
  for (let i = 0; i < 6; i++)
    for (let j = i + 1; j < 6; j++) {
      let [r1, c1] = a[i], [r2, c2] = a[j];
      if (r1 === r2 || c1 === c2 || (Math.abs(r1 - r2) < 2 && Math.abs(c1 - c2) < 2)) return false;
    }
  return true;
}

function undoMW() { if (mwHist.length) { mwGrid = mwHist.pop(); drawMW(); } }
function hintMW() {
  for (let [r, c] of SOL_MW)
    if (mwGrid[r][c] !== 2) { mwGrid[r][c] = 2; drawMW(); return; }
}

/* 3. СОВПАДЕНИЕ ЧИСЕЛ */
let nmArr = [], nmSel = null, nmHint = [], nmScore = 0, nmAdds = 4;

function initNM() {
  nmArr = Array(36).fill().map(() => ({ v: (Math.random() * 9 | 0) + 1, c: 0 }));
  nmSel = null; nmHint = []; nmScore = 0; nmAdds = 4;
  document.getElementById('nm-score').innerText = 0;
  document.getElementById('nm-adds').innerText = 4;
  drawNM();
}

function drawNM() {
  const b = document.getElementById('nm-board');
  b.innerHTML = '';
  nmArr.forEach((x, i) => {
    const el = document.createElement('div');
    el.className = 'nm-cell' + (x.c ? ' clr' : '') + (nmSel === i ? ' sel' : '') + (nmHint.includes(i) ? ' hint' : '');
    el.innerText = x.v;
    el.onclick = () => clickNM(i);
    b.appendChild(el);
  });
}

function clickNM(i) {
  nmHint = [];
  if (nmSel === null) { nmSel = i; drawNM(); return; }
  if (nmSel === i) { nmSel = null; drawNM(); return; }
  const a = nmArr[nmSel], b = nmArr[i];
  if (a.v === b.v || a.v + b.v === 10) {
    a.c = b.c = 1; nmScore += 20; addCoins(2);
    document.getElementById('nm-score').innerText = nmScore;
  }
  nmSel = null; drawNM();
}

function addRowsNM() {
  if (nmAdds <= 0) return;
  nmAdds--;
  document.getElementById('nm-adds').innerText = nmAdds;
  nmArr = nmArr.concat(nmArr.filter(x => !x.c).slice(0, 18).map(x => ({ v: x.v, c: 0 })));
  drawNM();
}

function hintNM() {
  for (let i = 0; i < nmArr.length; i++) {
    if (nmArr[i].c) continue;
    for (let j = i + 1; j < nmArr.length; j++) {
      if (nmArr[j].c) continue;
      if (nmArr[i].v === nmArr[j].v || nmArr[i].v + nmArr[j].v === 10) {
        nmHint = [i, j]; drawNM(); return;
      }
    }
  }
}

/* 4. СУДОКУ */
const S_INIT = [
  [5,3,0,0,7,0,0,0,0],[6,0,0,1,9,5,0,0,0],[0,9,8,0,0,0,0,6,0],
  [8,0,0,0,6,0,0,0,3],[4,0,0,8,0,3,0,0,1],[7,0,0,0,2,0,0,0,6],
  [0,6,0,0,0,0,2,8,0],[0,0,0,4,1,9,0,0,5],[0,0,0,0,8,0,0,7,9]
];
const S_SOL = [
  [5,3,4,6,7,8,9,1,2],[6,7,2,1,9,5,3,4,8],[1,9,8,3,4,2,5,6,7],
  [8,5,9,7,6,1,4,2,3],[4,2,6,8,5,3,7,9,1],[7,1,3,9,2,4,8,5,6],
  [9,6,1,5,3,7,2,8,4],[2,8,7,4,1,9,6,3,5],[3,4,5,2,8,6,1,7,9]
];
let sdGrid = [], sdAct = null, sdErr = 0;

function initSD() {sdGrid = JSON.parse(JSON.stringify(S_INIT));
sdAct = null; sdErr = 0;
document.getElementById('sd-err').innerText = '0 / 3';
drawSD();
const pad = document.getElementById('sd-pad');
pad.innerHTML = '';
for (let n = 1; n <= 9; n++) {
const btn = document.createElement('button');
btn.className = 'sd-btn';
btn.innerText = n;
btn.onclick = () => putSD(n);
pad.appendChild(btn);
}
}
function drawSD() {
const b = document.getElementById('sd-board');
b.innerHTML = '';
for (let r = 0; r < 9; r++) {
for (let c = 0; c < 9; c++) {
const el = document.createElement('div');
const fix = S_INIT[r][c] !== 0;
el.className = 'sd-sq ' + (fix ? 'fixed' : 'user');
if (r === 2 || r === 5) el.classList.add('b-bot');
if (sdAct && sdAct[0] === r && sdAct[1] === c) el.classList.add('cur');
el.innerText = sdGrid[r][c] || '';
el.onclick = () => { if (!fix) { sdAct = [r, c]; drawSD(); } };
b.appendChild(el);
}
}
}
function putSD(n) {
if (!sdAct) return;
const [r, c] = sdAct;
if (S_SOL[r][c] !== n) {
sdErr++;
document.getElementById('sd-err').innerText = sdErr + ' / 3';
if (sdErr >= 3) { alert('3 ошибки! Начинаем заново.'); initSD(); }
return;
}
sdGrid[r][c] = n; drawSD();
if (JSON.stringify(sdGrid) === JSON.stringify(S_SOL)) {
addCoins(30); setTimeout(() => alert('Судоку решено! +30 ⚡'), 100);
}
}
function eraseSD() { if (sdAct) { sdGrid[sdAct[0]][sdAct[1]] = 0; drawSD(); } }
function hintSD() {
for (let r = 0; r < 9; r++)
for (let c = 0; c < 9; c++)
if (sdGrid[r][c] === 0) { sdGrid[r][c] = S_SOL[r][c]; drawSD(); return; }
  }
