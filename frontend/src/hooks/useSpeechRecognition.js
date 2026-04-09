import { useEffect, useRef, useState } from 'react';
import { logClientAction, logClientError } from '../utils/debug.js';

export const useSpeechRecognition = ({ enabled, onResult, onError }) => {
  const recognitionRef = useRef(null);
  const onResultRef = useRef(onResult);
  const onErrorRef = useRef(onError);
  const shouldRestartRef = useRef(false);
  const isStartingRef = useRef(false);
  const isActiveRef = useRef(false);
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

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
      logClientAction('System is listening');
      setListening(true);
    };
    recognition.onresult = (event) => {
      const transcript = event.results[event.results.length - 1][0].transcript;
      logClientAction('Speech transcript received', { transcript });
      onResultRef.current?.(transcript);
    };
    recognition.onerror = (event) => {
      logClientError('Speech recognition error', { error: event.error });
      onErrorRef.current?.(event.error);
    };
    recognition.onend = () => {
      isStartingRef.current = false;
      isActiveRef.current = false;
      if (shouldRestartRef.current) {
        try {
          isStartingRef.current = true;
          recognition.start();
          setListening(true);
        } catch (error) {
          isStartingRef.current = false;
          setListening(false);
        }
      } else {
        logClientAction('Speech recognition stopped');
        setListening(false);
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
  }, []);

  useEffect(() => {
    const recognition = recognitionRef.current;

    if (!recognition || !supported) {
      return;
    }

    shouldRestartRef.current = enabled;

    if (enabled && !listening && !isStartingRef.current && !isActiveRef.current) {
      try {
        isStartingRef.current = true;
        logClientAction('Speech recognition start requested');
        recognition.start();
      } catch (error) {
        isStartingRef.current = false;
        logClientError('Speech recognition start failed', { error: error.message });
      }
    }

    if (!enabled && (listening || isStartingRef.current || isActiveRef.current)) {
      shouldRestartRef.current = false;
      isStartingRef.current = false;
      try {
        logClientAction('Speech recognition stop requested');
        recognition.stop();
      } catch (error) {
        logClientError('Speech recognition stop failed', { error: error.message });
        return;
      }
    }
  }, [enabled, listening, supported]);

  return { supported, listening };
};
