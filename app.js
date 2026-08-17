const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const dbConfig = require('./config/db.config');
const initDatabase = require('./db/init');

const authRoutes = require('./routes/auth.routes');
const studentRoutes = require('./routes/student.routes');
const attendanceRoutes = require('./routes/attendance.routes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/attendance', attendanceRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal server error.' });
});

initDatabase()
  .then(() => {
    app.listen(dbConfig.serverPort, () => {
      console.log(`Student Attendance System running on http://localhost:${dbConfig.serverPort}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err.message);
    console.error('Make sure MySQL is running and credentials in server/.env are correct.');
    process.exit(1);
  });
