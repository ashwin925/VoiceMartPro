import { useCallback, useRef } from 'react';

export const useSpeechSynthesis = () => {
  const lastUtteranceRef = useRef('');

  const speak = useCallback((text) => {
    if (!('speechSynthesis' in window) || !text) {
      return;
    }

    window.speechSynthesis.cancel();
    lastUtteranceRef.current = text;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  }, []);

  const stop = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const continueSpeech = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.resume();
    }
  }, []);

  const repeat = useCallback(() => {
    if (lastUtteranceRef.current) {
      const utterance = new SpeechSynthesisUtterance(lastUtteranceRef.current);
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  return { speak, stop, continueSpeech, repeat };
};
