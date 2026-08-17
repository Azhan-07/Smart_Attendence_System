require('dotenv').config();

if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'change_this_secret_key_in_production') {
  console.error('FATAL: JWT_SECRET is not set or is using the default value. Set a strong secret in .env');
  process.exit(1);
}

if (!process.env.DB_PASSWORD || process.env.DB_PASSWORD === 'your_mysql_password_here') {
  console.error('FATAL: DB_PASSWORD is not set in .env. Configure your MySQL password.');
  process.exit(1);
}

if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD === 'change_this_admin_password') {
  console.error('FATAL: ADMIN_PASSWORD is not set in .env. Set a secure admin password.');
  process.exit(1);
}

module.exports = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'student_attendance',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  serverPort: parseInt(process.env.PORT, 10) || 3000,
  adminUsername: process.env.ADMIN_USERNAME || 'admin',
  adminPassword: process.env.ADMIN_PASSWORD
};
