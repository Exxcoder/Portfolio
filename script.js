// ==========================================================================
// 1. Управление аудиосистемой (WAV-файлы + Web Audio API Fallback)
// ==========================================================================
let audioEnabled = false;
let audioCtx = null;

const soundFiles = {
  click: new Audio('sounds/click.wav'),
  beep: new Audio('sounds/beep.wav'),
  success: new Audio('sounds/success.wav'),
  node: new Audio('sounds/node.wav'),
  supernova: new Audio('sounds/supernova.wav')
};

Object.values(soundFiles).forEach(audio => {
  audio.volume = 0.25;
});

function toggleAudio() {
  audioEnabled = !audioEnabled;
  const btn = document.getElementById('audioToggleBtn');
  if (audioEnabled) {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (btn) btn.classList.add('active');
    playSound('beep', 880, 0.08, 'sine');
    showToast('Космические звуковые эффекты включены');
  } else {
    if (btn) btn.classList.remove('active');
    showToast('Звуковые эффекты выключены');
  }
}

function playSound(soundName, freq = 440, duration = 0.08, type = 'sine') {
  if (!audioEnabled) return;
  const audio = soundFiles[soundName];
  if (audio) {
    try {
      audio.currentTime = 0;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => synthBeep(freq, duration, type));
        return;
      }
    } catch (e) {
      synthBeep(freq, duration, type);
      return;
    }
  }
  synthBeep(freq, duration, type);
}

function synthBeep(freq = 440, duration = 0.08, type = 'sine') {
  if (!audioEnabled) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (err) {
    console.warn('Audio synth error:', err);
  }
}

// ==========================================================================
// 2. 3D-космос со звёздным полем и метеорами
// ==========================================================================
const cosmosCanvas = document.getElementById('cosmosCanvas');
const cosmosCtx = cosmosCanvas ? cosmosCanvas.getContext('2d') : null;
let cWidth = 0;
let cHeight = 0;

function resizeCosmos() {
  if (!cosmosCanvas) return;
  cWidth = cosmosCanvas.width = window.innerWidth;
  cHeight = cosmosCanvas.height = window.innerHeight;
}
resizeCosmos();
window.addEventListener('resize', resizeCosmos);

const STAR_COUNT = 950;
const FOV = 420;
const stars = [];
const meteors = [];

let mouseX = 0;
