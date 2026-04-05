import { useEffect, useRef, useState } from 'react';

export const useSpeechRecognition = ({ enabled, onResult, onError }) => {
  const recognitionRef = useRef(null);
  const shouldRestartRef = useRef(false);
  const isStartingRef = useRef(false);
  const isActiveRef = useRef(false);
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!Recognition) {
      setSupported(false);
      return undefined;
    }

    const recognition = new Recognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      isStartingRef.current = false;
      isActiveRef.current = true;
      setListening(true);
    };
    recognition.onresult = (event) => {
      const transcript = event.results[event.results.length - 1][0].transcript;
      onResult?.(transcript);
    };
    recognition.onerror = (event) => onError?.(event.error);
    recognition.onend = () => {
      isStartingRef.current = false;
      isActiveRef.current = false;
      setListening(false);
      if (shouldRestartRef.current) {
        try {
          isStartingRef.current = true;
          recognition.start();
        } catch (error) {
          isStartingRef.current = false;
        }
      }
    };

    recognitionRef.current = recognition;
    return () => {
      shouldRestartRef.current = false;
      isStartingRef.current = false;
      isActiveRef.current = false;
      try {
        recognition.stop();
      } catch (error) {
        return undefined;
      }
    };
  }, [onError, onResult]);

  useEffect(() => {
    const recognition = recognitionRef.current;

    if (!recognition || !supported) {
      return;
    }

    shouldRestartRef.current = enabled;

    if (enabled && !listening && !isStartingRef.current && !isActiveRef.current) {
      try {
        isStartingRef.current = true;
        recognition.start();
      } catch (error) {
        isStartingRef.current = false;
      }
    }

    if (!enabled && (listening || isStartingRef.current || isActiveRef.current)) {
      shouldRestartRef.current = false;
      isStartingRef.current = false;
      try {
        recognition.stop();
      } catch (error) {
        return;
      }
    }
  }, [enabled, listening, supported]);

  return { supported, listening };
};
