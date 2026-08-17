const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const dbConfig = require('../config/db.config');

async function initDatabase() {
  const connection = await mysql.createConnection({
    host: dbConfig.host,
    user: dbConfig.user,
    password: dbConfig.password,
    port: dbConfig.port,
    multipleStatements: true
  });

  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\``);
  await connection.query(`USE \`${dbConfig.database}\``);

  await connection.query(`
    CREATE TABLE IF NOT EXISTS admins (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(50) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await connection.query(`
    CREATE TABLE IF NOT EXISTS students (
      id INT AUTO_INCREMENT PRIMARY KEY,
      roll_number VARCHAR(50) NOT NULL UNIQUE,
      name VARCHAR(100) NOT NULL,
      department VARCHAR(100) NOT NULL,
      semester VARCHAR(20) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await connection.query(`
    CREATE TABLE IF NOT EXISTS attendance (
      id INT AUTO_INCREMENT PRIMARY KEY,
      student_id INT NOT NULL,
      attendance_date DATE NOT NULL,
      attendance_time TIME NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'Present',
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
      UNIQUE KEY unique_student_date (student_id, attendance_date)
    )
  `);

  const [admins] = await connection.query('SELECT id FROM admins LIMIT 1');
  if (admins.length === 0) {
    const hashedPassword = await bcrypt.hash(dbConfig.adminPassword, 10);
    await connection.query(
      'INSERT INTO admins (username, password) VALUES (?, ?)',
      [dbConfig.adminUsername, hashedPassword]
    );
    console.log('Default admin created -> username: ' + dbConfig.adminUsername);
  }

  await connection.end();
  console.log('Database initialized successfully');
}

module.exports = initDatabase;
