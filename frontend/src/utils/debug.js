export const logClientAction = (label, payload) => {
  console.info(`[VoiceMartz][Client] ${label}`, payload ?? '');
};

export const logClientError = (label, payload) => {
  console.error(`[VoiceMartz][Client Error] ${label}`, payload ?? '');
};
