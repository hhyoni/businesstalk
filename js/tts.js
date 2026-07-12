export function isSpeechSupported(win = globalThis) {
  return !!win && 'speechSynthesis' in win;
}

export function pickEnglishVoice(voices) {
  return (
    voices.find((v) => v.lang === 'en-US')
    || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en'))
    || voices[0]
    || null
  );
}

// Builds a speaker bound to the browser SpeechSynthesis API. Selects an
// English voice (re-selecting when the voice list loads asynchronously) and
// exposes a `speak(text)` method. When speech is unsupported, `speak` is a
// no-op that returns false and `supported` is false.
export function createSpeaker(win = globalThis) {
  if (!isSpeechSupported(win)) {
    return { supported: false, speak: () => false };
  }
  const synth = win.speechSynthesis;
  let voice = pickEnglishVoice(synth.getVoices());

  if (typeof synth.addEventListener === 'function') {
    synth.addEventListener('voiceschanged', () => {
      voice = pickEnglishVoice(synth.getVoices());
    });
  }

  return {
    supported: true,
    speak: (text) => {
      const utt = new win.SpeechSynthesisUtterance(text);
      if (voice) utt.voice = voice;
      utt.lang = (voice && voice.lang) || 'en-US';
      utt.rate = 0.95;
      synth.cancel();
      synth.speak(utt);
      return true;
    },
  };
}
