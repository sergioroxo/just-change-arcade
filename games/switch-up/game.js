const beats = [
  { category: 'Clothes', kicker: 'THE LOOK', title: 'Dress the part.', prompt: 'Your launch look is waiting. Which version feels more convincing?', symbol: '✦', colors: ['#ff5e5b','#ffc857'], a: ['Quiet classic','Blend in beautifully'], b: ['Bold standard','Lead by example'] },
  { category: 'Speech', kicker: 'THE VOICE', title: 'Say it right.', prompt: 'Every new life deserves a new vocabulary. Choose your signature tone.', symbol: '“ ”', colors: ['#3ec6e0','#dcff55'], a: ['Soft-spoken','Make nothing awkward'], b: ['Straight talk','Make certainty sell'] },
  { category: 'Dating', kicker: 'THE MATCH', title: 'Find your fit.', prompt: 'Your next chapter looks better together. Select the chemistry we can promote.', symbol: '♡', colors: ['#ff6fa9','#ff9b55'], a: ['Slow romance','A tasteful beginning'], b: ['Power couple','A visible success'] },
  { category: 'Worship', kicker: 'THE SPIRIT', title: 'Tune your signal.', prompt: 'Belonging has a frequency. How will you show you are listening?', symbol: '◉', colors: ['#805ad5','#ffc857'], a: ['Private devotion','Keep the change inward'], b: ['Front-row fire','Make the change public'] },
  { category: 'Family', kicker: 'THE HOME', title: 'Picture proper.', prompt: 'Build the home that completes the campaign. Pick a frame for the portrait.', symbol: '⌂', colors: ['#dcff55','#3ec6e0'], a: ['Neat and quiet','No questions at dinner'], b: ['Big and bright','Proof in every room'] },
  { category: 'Work', kicker: 'THE FUTURE', title: 'Make it work.', prompt: 'Your new life needs a role. Which success story should we put on the billboard?', symbol: '↗', colors: ['#ffc857','#ff5e5b'], a: ['Reliable support','Fit the team'], b: ['Model leader','Sell the standard'] }
];

const $ = (selector) => document.querySelector(selector);
const screens = ['intro','choice-screen','reveal-screen','trailer-screen','refusal-screen'];
const soundtrack = $('#soundtrack');
const note = $('#content-note');
let beatIndex = 0;
let choices = [];
let pointerStart = null;
let holding = false;
let holdStart = 0;
let holdFrame = null;

function showScreen(id) {
  screens.forEach((screenId) => {
    const screen = document.getElementById(screenId);
    const active = screenId === id;
    screen.hidden = !active;
    screen.classList.toggle('is-active', active);
  });
  const target = document.getElementById(id);
  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
}

function renderBeat() {
  const beat = beats[beatIndex];
  $('#beat-counter').textContent = `BEAT ${String(beatIndex + 1).padStart(2,'0')} / 06`;
  $('#category-label').textContent = beat.category.toUpperCase();
  $('#progress-fill').style.width = `${(beatIndex / beats.length) * 100}%`;
  $('#card-kicker').textContent = beat.kicker;
  $('#beat-title').textContent = beat.title;
  $('#beat-prompt').textContent = beat.prompt;
  $('#art-symbol').textContent = beat.symbol;
  $('#card-art').style.background = `linear-gradient(135deg, ${beat.colors[0]}, ${beat.colors[1]})`;
  $('#a-title').textContent = beat.a[0];
  $('#a-copy').textContent = beat.a[1];
  $('#b-title').textContent = beat.b[0];
  $('#b-copy').textContent = beat.b[1];
  const card = $('#choice-card');
  card.className = 'choice-card';
  card.style.transform = '';
  $('.swipe-left').style.opacity = 0;
  $('.swipe-right').style.opacity = 0;
}

function choose(side) {
  if ($('#choice-screen').hidden || beatIndex >= beats.length) return;
  const beat = beats[beatIndex];
  const choice = side === 'A' ? beat.a[0] : beat.b[0];
  choices.push({ category: beat.category, side, choice, compliance: 14 });
  const card = $('#choice-card');
  card.classList.add(side === 'A' ? 'fly-left' : 'fly-right');
  beatIndex += 1;
  if (navigator.vibrate) navigator.vibrate(20);
  window.setTimeout(() => {
    if (beatIndex < beats.length) renderBeat();
    else revealResults();
  }, 270);
}

function revealResults() {
  showScreen('reveal-screen');
  const ledger = $('#ledger');
  ledger.innerHTML = choices.map((item) => `
    <div class="ledger-row">
      <span>${item.category}</span><b>Side ${item.side} · ${item.choice}</b><em>+${item.compliance} fit</em>
    </div>`).join('');
  const target = choices.length * 14;
  let current = 0;
  const ticker = window.setInterval(() => {
    current += 2;
    $('#compliance-number').textContent = `${Math.min(current,target)}%`;
    if (current >= target) {
      window.clearInterval(ticker);
      $('#convergence-copy').textContent = 'Every route supplied the same metric. Every cut unlocks the same trailer.';
    }
  }, 30);
}

function startExperience() {
  note.close();
  beatIndex = 0;
  choices = [];
  renderBeat();
  showScreen('choice-screen');
  soundtrack.volume = .55;
  soundtrack.play().catch(() => {
    $('#audio-toggle').setAttribute('aria-pressed','false');
    $('#audio-toggle').setAttribute('aria-label','Play music');
  });
}

function beginRefusal() {
  if (!$('#trailer-screen').hidden) {
    endHold();
    soundtrack.volume = .2;
    showScreen('refusal-screen');
    $('#annotation').focus();
  }
}

function startHold(event) {
  if (event.type === 'keydown' && !['Enter',' '].includes(event.key)) return;
  if (event.repeat || holding) return;
  event.preventDefault();
  holding = true;
  holdStart = performance.now();
  $('#hold-refuse').classList.add('is-holding');
  const tick = (now) => {
    if (!holding) return;
    const ratio = Math.min((now - holdStart) / 1300, 1);
    $('.hold-progress').style.width = `${ratio * 100}%`;
    if (ratio >= 1) beginRefusal();
    else holdFrame = requestAnimationFrame(tick);
  };
  holdFrame = requestAnimationFrame(tick);
}

function endHold() {
  holding = false;
  cancelAnimationFrame(holdFrame);
  $('#hold-refuse').classList.remove('is-holding');
  $('.hold-progress').style.width = 0;
}

$('#enter-button').addEventListener('click', () => note.showModal());
$('#continue-button').addEventListener('click', startExperience);
document.querySelectorAll('[data-open-note]').forEach((link) => link.addEventListener('click', (event) => { event.preventDefault(); note.showModal(); }));
$('#choose-a').addEventListener('click', () => choose('A'));
$('#choose-b').addEventListener('click', () => choose('B'));
$('#audio-toggle').addEventListener('click', () => {
  const muted = !soundtrack.muted;
  soundtrack.muted = muted;
  $('#audio-toggle').setAttribute('aria-pressed', String(!muted));
  $('#audio-toggle').setAttribute('aria-label', muted ? 'Play music' : 'Mute music');
  $('.wave').style.opacity = muted ? .2 : 1;
});
$('#play-trailer').addEventListener('click', () => {
  const aCount = choices.filter((choice) => choice.side === 'A').length;
  $('#trailer-side').textContent = aCount >= choices.length / 2 ? 'A' : 'B';
  showScreen('trailer-screen');
});
$('#close-campaign').addEventListener('click', beginRefusal);
$('#hold-refuse').addEventListener('pointerdown', startHold);
$('#hold-refuse').addEventListener('pointerup', endHold);
$('#hold-refuse').addEventListener('pointercancel', endHold);
$('#hold-refuse').addEventListener('pointerleave', endHold);
$('#hold-refuse').addEventListener('keydown', startHold);
$('#hold-refuse').addEventListener('keyup', endHold);

$('#choice-card').addEventListener('pointerdown', (event) => {
  pointerStart = { x: event.clientX, id: event.pointerId };
  event.currentTarget.setPointerCapture(event.pointerId);
  event.currentTarget.classList.add('is-dragging');
});
$('#choice-card').addEventListener('pointermove', (event) => {
  if (!pointerStart || event.pointerId !== pointerStart.id) return;
  const distance = event.clientX - pointerStart.x;
  event.currentTarget.style.transform = `translateX(${distance}px) rotate(${distance / 20}deg)`;
  $('.swipe-left').style.opacity = String(Math.max(0, Math.min(1, -distance / 80)));
  $('.swipe-right').style.opacity = String(Math.max(0, Math.min(1, distance / 80)));
});
function releaseCard(event) {
  if (!pointerStart || event.pointerId !== pointerStart.id) return;
  const distance = event.clientX - pointerStart.x;
  event.currentTarget.classList.remove('is-dragging');
  pointerStart = null;
  if (Math.abs(distance) > 70) choose(distance < 0 ? 'A' : 'B');
  else {
    event.currentTarget.style.transform = '';
    $('.swipe-left').style.opacity = 0;
    $('.swipe-right').style.opacity = 0;
  }
}
$('#choice-card').addEventListener('pointerup', releaseCard);
$('#choice-card').addEventListener('pointercancel', releaseCard);

document.addEventListener('keydown', (event) => {
  if (!$('#choice-screen').hidden && !event.repeat) {
    if (event.key === 'ArrowLeft') { event.preventDefault(); choose('A'); }
    if (event.key === 'ArrowRight') { event.preventDefault(); choose('B'); }
  }
  if (!$('#trailer-screen').hidden && event.key === 'Escape') beginRefusal();
});

function writeAnnotation() {
  const value = $('#annotation').value.trim();
  if (value) {
    $('#annotation-output').textContent = value;
    $('#annotation').value = '';
  }
}
$('#write-button').addEventListener('click', writeAnnotation);
$('#annotation').addEventListener('keydown', (event) => { if (event.key === 'Enter') writeAnnotation(); });
$('#restart-button').addEventListener('click', () => {
  soundtrack.currentTime = 0;
  startExperience();
});

window.addEventListener('DOMContentLoaded', () => note.showModal());
