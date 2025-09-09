const lights = [...document.querySelectorAll('.light')];
const startBtn = document.getElementById('startBtn');
const statusEl = document.getElementById('status');
const bestEl = document.getElementById('best');
const lastEl = document.getElementById('last');
const leaderboardList = document.getElementById('leaderboardList');

let phase = 'idle';
let tGo = 0, tClick = 0, pendingTimers = [];

const getBest = () => Number(localStorage.getItem('f1_best') || 0);
const setBest = (v) => localStorage.setItem('f1_best', String(v));
const getLeaderboard = () => JSON.parse(localStorage.getItem('f1_leaderboard') || '[]');
const setLeaderboard = (arr) => localStorage.setItem('f1_leaderboard', JSON.stringify(arr));
const fmt = (n) => Math.round(n);

function setLightsOn(on) {
  lights.forEach(el => el.classList.toggle('on', on));
}

function clearTimers() {
  pendingTimers.forEach(id => clearTimeout(id));
  pendingTimers = [];
}

function armSequence() {
  phase = 'lightson';
  setLightsOn(false);
  statusEl.textContent = 'Lights On…';

  const lightInterval = 1000; 

  lights.forEach((el, i) => {
    pendingTimers.push(setTimeout(() => {
      el.classList.add('on');
    }, lightInterval * (i)));
  });
  
  const allOnDelay = lightInterval * lights.length;
  pendingTimers.push(setTimeout(() => {
    phase = 'wait';
    statusEl.textContent = 'Wait for it…';
    
    const extra = 1500 + Math.random() * 1200;
    pendingTimers.push(setTimeout(go, extra));
  }, allOnDelay));
}

function go() {
  if (phase !== 'wait') return;
  setLightsOn(false);
  phase = 'go';
  tGo = performance.now();
  statusEl.textContent = 'Lights Out!';
  statusEl.classList.remove('bad');
  statusEl.classList.add('good');
}

function falseStart() {
  phase = 'done';
  clearTimers();
  setLightsOn(false);
  statusEl.textContent = 'Jump start!';
  statusEl.classList.remove('good');
  statusEl.classList.add('bad');
  lastEl.textContent = 'Penalty';
}

function handleAttempt() {
  if (phase === 'lightson' || phase === 'wait') {
    falseStart();
    return;
  }
  if (phase === 'go') {
    tClick = performance.now();
    const rt = tClick - tGo;
    finish(rt);
  }
}

function finish(rt) {
  phase = 'done';
  clearTimers();
  const ms = fmt(rt);
  lastEl.textContent = ms;
  statusEl.textContent = `Reaction: ${ms} ms`;
  statusEl.classList.remove('bad', 'good');

  const best = getBest();
  if (!best || ms < best) {
    setBest(ms);
  }
  bestEl.textContent = getBest() ? getBest() : '—';

  // Update leaderboard
  let board = getLeaderboard();
  board.push(ms);
  board.sort((a, b) => a - b);
  board = board.slice(0, 5);
  setLeaderboard(board);
  renderLeaderboard();
}

function reset() {
  clearTimers();
  setLightsOn(false);
  statusEl.textContent = 'Ready';
  statusEl.classList.remove('bad', 'good');
  phase = 'idle';
}

function renderLeaderboard() {
  const board = getLeaderboard();
  leaderboardList.innerHTML = board.map((t) => `<li>${t} ms</li>`).join('');
}

startBtn.addEventListener('click', () => {
  reset();
  armSequence();
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    if (phase === 'idle' || phase === 'done') {
      reset();
      armSequence();
    } else {
      handleAttempt();
    }
  }
});

window.addEventListener('pointerdown', () => {
  if (phase === 'idle' || phase === 'done') {
    reset();
    armSequence();
  } else {
    handleAttempt();
  }
});

const b = getBest();
bestEl.textContent = b ? b : '—';
renderLeaderboard();
