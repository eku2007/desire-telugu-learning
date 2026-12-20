// Audio service: Telugu Text-to-Speech + lightweight Web Audio SFX.
// Gracefully degrades if browser lacks Telugu TTS voices or audio permissions.

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(freq = 440, duration = 0.14, type = 'sine', volume = 0.12) {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Ignore audio errors on locked contexts
  }
}

export function playSfx(kind, enabled = true) {
  if (!enabled) return;
  if (kind === 'correct') {
    playTone(523.25, 0.1, 'triangle', 0.12);
    setTimeout(() => playTone(659.25, 0.14, 'triangle', 0.13), 85);
    setTimeout(() => playTone(783.99, 0.2, 'triangle', 0.12), 170);
  } else if (kind === 'wrong') {
    playTone(220, 0.16, 'sawtooth', 0.08);
    setTimeout(() => playTone(170, 0.22, 'sawtooth', 0.07), 120);
  } else if (kind === 'levelup') {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) =>
      setTimeout(() => playTone(f, 0.22, 'triangle', 0.14), idx * 100)
    );
  } else if (kind === 'coin') {
    playTone(987.77, 0.08, 'sine', 0.1);
    setTimeout(() => playTone(1318.51, 0.14, 'sine', 0.1), 70);
  } else if (kind === 'click') {
    playTone(420, 0.05, 'sine', 0.05);
  }
}

export function getTeluguVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices() || [];
  return voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('te'));
}

export function speakTelugu(text, rate = 0.88, fallbackRoman = '') {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve({ ok: false, reason: 'unsupported' });
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const voices = window.speechSynthesis.getVoices() || [];
      const teluguVoice = voices.find((v) => v.lang?.toLowerCase().startsWith('te'));
      const indianVoice = voices.find((v) => v.lang?.toLowerCase().includes('in'));

      const utterance = new SpeechSynthesisUtterance(teluguVoice ? text : fallbackRoman || text);
      if (teluguVoice) {
        utterance.voice = teluguVoice;
        utterance.lang = teluguVoice.lang;
      } else if (indianVoice) {
        utterance.voice = indianVoice;
        utterance.lang = 'te-IN';
      } else {
        utterance.lang = 'te-IN';
      }
      utterance.rate = rate;
      utterance.pitch = 1.0;

      utterance.onend = () => resolve({ ok: true, usedNativeTelugu: Boolean(teluguVoice) });
      utterance.onerror = () => resolve({ ok: false, reason: 'error' });

      window.speechSynthesis.speak(utterance);
      // Safety resolve in case browser never fires onend
      setTimeout(() => resolve({ ok: true, usedNativeTelugu: Boolean(teluguVoice) }), 3500);
    } catch {
      resolve({ ok: false, reason: 'exception' });
    }
  });
}

export function supportsSpeechRecognition() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function createTeluguRecognizer({ onResult, onError, onEnd }) {
  if (!supportsSpeechRecognition()) return null;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const rec = new Recognition();
  rec.lang = 'te-IN';
  rec.interimResults = false;
  rec.maxAlternatives = 3;

  rec.onresult = (event) => {
    const results = [];
    for (let i = 0; i < event.results[0].length; i++) {
      results.push(event.results[0][i].transcript);
    }
    onResult?.(results);
  };
  rec.onerror = (event) => onError?.(event.error || 'error');
  rec.onend = () => onEnd?.();
  return rec;
}
