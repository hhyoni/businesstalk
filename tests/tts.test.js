import { describe, it, expect } from 'vitest';
import { pickEnglishVoice, isSpeechSupported } from '../js/tts.js';

describe('pickEnglishVoice', () => {
  it('prefers en-US', () => {
    const voices = [{ lang: 'ko-KR' }, { lang: 'en-GB' }, { lang: 'en-US' }];
    expect(pickEnglishVoice(voices)).toEqual({ lang: 'en-US' });
  });
  it('falls back to any English voice', () => {
    expect(pickEnglishVoice([{ lang: 'ko-KR' }, { lang: 'en-AU' }])).toEqual({ lang: 'en-AU' });
  });
  it('returns null when there are no voices', () => {
    expect(pickEnglishVoice([])).toBe(null);
  });
});

describe('isSpeechSupported', () => {
  it('is true when speechSynthesis exists', () => {
    expect(isSpeechSupported({ speechSynthesis: {} })).toBe(true);
  });
  it('is false otherwise', () => {
    expect(isSpeechSupported({})).toBe(false);
  });
});
