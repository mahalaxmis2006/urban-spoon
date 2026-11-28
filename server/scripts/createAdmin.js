import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import connectDB from '../config/db.js';
import Admin from '../models/Admin.js';

const run = async () => {
  await connectDB();

  const name = process.env.ADMIN_NAME || 'Elena Vance';
  const email = (process.env.ADMIN_EMAIL || 'admin@urbanspoon.studio').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || 'UrbanSpoonAdmin!2026';

  let admin = await Admin.findOne({ email });
  if (admin) {
    admin.name = name;
    admin.password = password;
    admin.role = 'superadmin';
    await admin.save();
    console.log(`Updated existing admin: ${email}`);
  } else {
    admin = await Admin.create({
      name,
      email,
      password,
      role: 'superadmin',
    });
    console.log(`Created admin account: ${email}`);
  }

  process.exit(0);
};

run().catch((err) => {
  console.error('Failed to create admin:', err.message);
  process.exit(1);
});
