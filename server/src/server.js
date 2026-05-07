import dotenv from 'dotenv';
import app from './app.js';
import { connectDB } from './utils/db.js';

dotenv.config();

const port = Number(process.env.PORT) || 5000;

connectDB()
  .then(() => {
    const server = app.listen(port, () => {
      console.log(`API running on port ${port}`);
    });

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`Port ${port} is already in use.`);
        console.error('Stop the old server process or change PORT in server/.env, for example PORT=5001.');
        process.exit(1);
      }

      console.error('Server failed to start', error);
      process.exit(1);
    });
  })
  .catch((error) => {
    console.error('Database connection failed', error);
    process.exit(1);
  });
