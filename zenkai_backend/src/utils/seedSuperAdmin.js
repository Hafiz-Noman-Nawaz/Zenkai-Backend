import User from '../models/User.model.js';
import { config } from '../config/env.js';

const seedSuperAdmin = async () => {
  try {
    const superEmail = config.superAdmin.email;
    const superPassword = config.superAdmin.password;

    if (!superEmail || !superPassword) {
      console.warn("⚠️ Super Admin credentials missing in .env. Skipping seed.");
      return;
    }

    const exists = await User.findOne({ email: superEmail });

    if (!exists) {
      await User.create({
        name: 'Super Admin',
        email: superEmail,
        password: superPassword, // Will be hashed by User model pre-save hook
        role: 'admin',
      });
      console.log('🛡️  Super Admin account seeded successfully.');
    } else {
       // Optional: Ensure role is always admin
       if(exists.role !== 'admin') {
           exists.role = 'admin';
           await exists.save();
           console.log('🛡️  Super Admin role restored.');
       }
    }
  } catch (error) {
    console.error('❌ Super Admin Seed Error:', error);
  }
};

export default seedSuperAdmin;