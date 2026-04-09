const requiredVariables = ['MONGODB_URI', 'JWT_SECRET'];

export const validateEnvironment = () => {
  const missing = requiredVariables.filter((key) => !process.env[key]?.trim());

  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  const warnings = [];

  if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    warnings.push('Email sending is not fully configured. Wishlist emails will be stored but not sent.');
  }

  if (!process.env.GEMINI_API_KEY) {
    warnings.push('Gemini API key is not configured. Chat replies will use the fallback message.');
  }

  return warnings;
};
