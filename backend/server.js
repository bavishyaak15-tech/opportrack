import 'dotenv/config';
import http from 'node:http';
import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { startReminderScheduler } from './services/reminderService.js';

const port = Number(process.env.PORT) || 5000;

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('Set JWT_SECRET in backend/.env to a random secret with at least 32 characters.');
  }
  await connectDB();
  const reminderTask = startReminderScheduler();
  const server = http.createServer(app);

  server.listen(port, () => {
    console.log(`OpporTrack API listening on http://localhost:${port}`);
  });

  let shuttingDown = false;
  async function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`${signal} received. Shutting down gracefully.`);
    reminderTask.stop();
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  }

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((error) => {
  console.error(`OpporTrack API could not start: ${error.message}`);
  process.exitCode = 1;
});
