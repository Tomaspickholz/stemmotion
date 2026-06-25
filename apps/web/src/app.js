const stems = ['vocals', 'drums', 'bass', 'other'];
const state = Object.fromEntries(stems.map((name, index) => [name, {
  gain: 1, muted: false, solo: false, energy: 0, phase: index * 1.7
}]));

const video = document.querySelector('#video');
const empty = document.querySelector('#empty');
const stage = document.querySelector('#stage');
const source = document.querySelector('#source');
const effect = document.querySelector('#effect');
const amount = document.querySelector('#amount');
const smoothing = document.querySelector('#smoothing');
const tracks = document.querySelector('#tracks');
let targetEnergy = 0;
let smoothedEnergy = 0;
let randomSeed = 1;

function formatTime(value) {
  if (!Number.isFinite(value)) return '00:00';
  const minutes = Math.floor(value / 60).toString().padStart(2, '0');
  const seconds = Math.floor(value % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function renderTracks() {
  tracks.innerHTML = stems.map(name => {
    const bars = Array.from({length: 55}, (_, i) => `<i class="bar" style="height:${6 + ((i * 13 + name.length * 9) % 24)}px"></i>`).join('');
    return `<div class="track" data-track="${name}">
      <span class="track-name">${name}</span>
      <button data-action="mute">Mute</button>
      <button data-action="solo">Solo</button>
      <div class="wave">${bars}</div>
      <span class="energy">0.00</span>
    </div>`;
  }).join('');
}

function activeStem(name) {
  const anySolo = stems.some(key => state[key].solo);
  return !state[name].muted && (!anySolo || state[name].solo);
}

function updateSignal(time) {
  stems.forEach((name, index) => {
    const s = state[name];
    const pulse = Math.max(0, Math.sin(time * (1.2 + index * .38) + s.phase + randomSeed));
    const detail = Math.max(0, Math.sin(time * (4.4 + index) + index));
    s.energy = activeStem(name) ? Math.min(1, pulse * .72 + detail * .28) * s.gain : 0;
    const row = document.querySelector(`[data-track="${name}"]`);
    row.querySelector('.energy').textContent = s.energy.toFixed(2);
    row.querySelectorAll('.bar').forEach((bar, barIndex) => {
      const activity = .25 + s.energy * (.45 + .55 * Math.abs(Math.sin(barIndex + time * 3)));
      bar.style.opacity = activity.toFixed(2);
    });
  });
  targetEnergy = state[source.value].energy;
}

function applyEffect() {
  const smoothingFactor = Number(smoothing.value) / 100;
  smoothedEnergy = smoothedEnergy * smoothingFactor + targetEnergy * (1 - smoothingFactor);
  const strength = Number(amount.value) / 100;
  let transform = 'scale(1)';
  let filter = 'none';
  if (effect.value === 'scale') transform = `scale(${1 + smoothedEnergy * strength * .12})`;
  if (effect.value === 'blur') filter = `blur(${smoothedEnergy * strength * 10}px)`;
  if (effect.value === 'saturation') filter = `saturate(${1 + smoothedEnergy * strength * 3})`;
  if (effect.value === 'brightness') filter = `brightness(${1 + smoothedEnergy * strength * .8})`;
  video.style.transform = transform;
  video.style.filter = filter;
}

function loop() {
  updateSignal(video.currentTime || performance.now() / 1000);
  applyEffect();
  document.querySelector('#time').textContent = `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`;
  requestAnimationFrame(loop);
}

renderTracks();
loop();

document.querySelector('#file').addEventListener('change', event => {
  const file = event.target.files[0];
  if (!file) return;
  video.src = URL.createObjectURL(file);
  video.style.display = 'block';
  empty.style.display = 'none';
});

document.querySelector('#play').addEventListener('click', () => video.paused ? video.play() : video.pause());
document.querySelector('#randomize').addEventListener('click', () => randomSeed = Math.random() * 20);
amount.addEventListener('input', () => document.querySelector('#amountValue').textContent = amount.value);
smoothing.addEventListener('input', () => document.querySelector('#smoothValue').textContent = smoothing.value);

tracks.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const row = button.closest('.track');
  const name = row.dataset.track;
  const action = button.dataset.action;
  state[name][action === 'mute' ? 'muted' : 'solo'] = !state[name][action === 'mute' ? 'muted' : 'solo'];
  button.classList.toggle('active');
});
