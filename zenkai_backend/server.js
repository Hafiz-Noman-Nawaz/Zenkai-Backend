import app from './src/app.js';
import connectDB from './src/config/db.js';
import seedSuperAdmin from './src/utils/seedSuperAdmin.js';
import { config } from './src/config/env.js';

// 1. Connect to Database
connectDB().then(async () => {
  // 2. Seed Super Admin (Only runs if DB is connected)
  await seedSuperAdmin();

  // 3. Start Server
  const PORT = config.port;
  app.listen(PORT, () => {
    console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  });
});