import dotenv from 'dotenv';
import { app } from './app.js';
import { connectDatabase } from './config/db.js';
import { validateEnvironment } from './config/env.js';

dotenv.config();

const port = Number(process.env.PORT || 5000);

const start = async () => {
  const warnings = validateEnvironment();
  warnings.forEach((warning) => console.warn(`[VoiceMartz][Startup Warning] ${warning}`));
  await connectDatabase();
  app.listen(port, () => {
    console.log(`VoiceMartz backend running on port ${port}`);
  });
};

start().catch((error) => {
  console.error('Failed to start backend:', error);
  process.exit(1);
});
