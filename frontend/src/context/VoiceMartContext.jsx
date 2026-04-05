import { createContext, useContext } from 'react';

export const VoiceMartContext = createContext(null);

export const useVoiceMart = () => {
  const context = useContext(VoiceMartContext);

  if (!context) {
    throw new Error('VoiceMartContext is not available.');
  }

  return context;
};
