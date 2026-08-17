const Student = require('../models/student.model');
const Attendance = require('../models/attendance.model');

function todayDate() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function nowTime() {
  const d = new Date();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

exports.markPresent = async (req, res, next) => {
  try {
    const { roll_number } = req.body;

    if (!roll_number) {
      return res.status(400).json({ message: 'Roll number is required.' });
    }

    const student = await Student.findByRollNumber(roll_number.trim());
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const date = todayDate();
    const existing = await Attendance.findByStudentAndDate(student.id, date);
    if (existing) {
      return res.status(409).json({
        message: `Attendance already recorded for ${student.name} today at ${existing.attendance_time}.`
      });
    }

    const time = nowTime();
    const record = await Attendance.markPresent(student.id, date, time);

    res.status(201).json({
      message: `Attendance marked for ${student.name}.`,
      record,
      student: {
        id: student.id,
        roll_number: student.roll_number,
        name: student.name,
        department: student.department,
        semester: student.semester
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.getToday = async (req, res, next) => {
  try {
    const records = await Attendance.findAll({ date: todayDate() });
    res.json(records);
  } catch (err) {
    next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const { date, roll_number } = req.query;
    const records = await Attendance.findAll({ date, roll_number });
    res.json(records);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const deleted = await Attendance.remove(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Attendance record not found.' });
    }
    res.json({ message: 'Attendance record deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

exports.getStats = async (req, res, next) => {
  try {
    const totalStudents = await Student.count();
    const presentToday = await Attendance.countPresentOn(todayDate());
    const percentage = totalStudents > 0 ? Math.round((presentToday / totalStudents) * 100) : 0;

    res.json({ totalStudents, presentToday, percentage });
  } catch (err) {
    next(err);
  }
};
