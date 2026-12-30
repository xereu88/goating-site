// The page plays by the game's own idea: moving earns minutes, scrolling spends them.
const $ = id => document.getElementById(id);
const route = [[100, 208], [75, 184.7], [125.6, 161.4], [78.2, 138.1], [116.3, 114.9], [88.2, 91.6], [105.4, 68.3], [75, 45]];
const start = 300;      // the goat begins the day at station 3
const goal = 30;        // active minutes in the example's daily goal
const worth = 60;       // app minutes a full goal is worth
let moved = 30, spent = 0, shown = start + 100, frame;

const saved = () => moved / goal * worth;
const minutes = n => n + (n === 1 ? ' minute' : ' minutes');

function place(height) {
  const i = Math.min(6, Math.floor(height / 100)), t = height / 100 - i;
  const [ax, ay] = route[i], [bx, by] = route[i + 1];
  $('goat').setAttribute('transform', `translate(${ax + (bx - ax) * t} ${ay + (by - ay) * t})`);
  document.querySelectorAll('.st').forEach(s => s.classList.toggle('on', s.dataset.n * 100 <= height));
}

function climb() {
  const target = start + moved / goal * 100;
  cancelAnimationFrame(frame);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return place(shown = target);
  const step = () => {
    shown += (target - shown) * .16;
    if (Math.abs(target - shown) < .5) shown = target;
    place(shown);
    if (shown !== target) frame = requestAnimationFrame(step);
  };
  step();
}

function count() {
  const left = Math.max(0, Math.ceil(saved() - spent * saved()));
  $('left').hidden = false;
  $('left').querySelector('span').textContent = left ? left + ' min left' : 'Locked';
  $('left').querySelector('img').src = left ? 'goat.svg' : 'goat-worried.svg';
  $('cost').textContent = moved
    ? `Getting down here used up all ${saved()} of your saved minutes. Your goat would like to go outside now.`
    : `You scrolled all this way with nothing saved. Your goat would like to go outside now.`;
}

function move() {
  moved = Number($('move').value);
  spent = 0;
  const station = Math.floor((start + moved / goal * 100) / 100);
  $('result').innerHTML = moved
    ? `<b>${minutes(moved)} of moving</b> ${moved % goal ? 'takes your goat past' : 'takes your goat up to'} station ${station} and saves <b>${minutes(saved())}</b> for your apps.`
    : `<b>No moving yet.</b> Your goat waits at station 3 and your apps stay locked.`;
  $('goat').setAttribute('href', moved > goal ? 'goat-joy.svg' : moved ? 'goat.svg' : 'goat-worried.svg');
  climb();
  count();
}

$('move').addEventListener('input', move);
document.querySelector('.try').addEventListener('submit', e => e.preventDefault());

// Minutes only run down, so scrolling back up doesn't refund them.
addEventListener('scroll', () => {
  const end = $('again').getBoundingClientRect().bottom + scrollY - innerHeight;
  spent = Math.max(spent, Math.min(1, scrollY / end));
  count();
}, { passive: true });

$('again').addEventListener('click', e => {
  e.preventDefault();
  scrollTo({ top: 0, behavior: 'instant' });
  $('move').focus({ preventScroll: true });
  requestAnimationFrame(() => requestAnimationFrame(move));
});

document.querySelector('.tiles').addEventListener('click', e => {
  const tile = e.target.closest('button');
  if (!tile) return;
  document.querySelectorAll('.tiles [aria-pressed]').forEach(b => b.removeAttribute('aria-pressed'));
  tile.setAttribute('aria-pressed', 'true');
  $('where').textContent = `${tile.getAttribute('aria-label')}: ${tile.dataset.place}`;
});

move();
