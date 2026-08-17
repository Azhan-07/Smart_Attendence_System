const pool = require('../db/pool');

module.exports = {
  async markPresent(studentId, date, time) {
    const [result] = await pool.query(
      "INSERT INTO attendance (student_id, attendance_date, attendance_time, status) VALUES (?, ?, ?, 'Present')",
      [studentId, date, time]
    );
    return this.findById(result.insertId);
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT a.*, s.roll_number, s.name, s.department, s.semester
       FROM attendance a
       JOIN students s ON s.id = a.student_id
       WHERE a.id = ?`,
      [id]
    );
    return rows[0];
  },

  async findByStudentAndDate(studentId, date) {
    const [rows] = await pool.query(
      'SELECT * FROM attendance WHERE student_id = ? AND attendance_date = ?',
      [studentId, date]
    );
    return rows[0];
  },

  async findAll({ date, roll_number: rollNumber } = {}) {
    let query = `SELECT a.*, s.roll_number, s.name, s.department, s.semester
                 FROM attendance a
                 JOIN students s ON s.id = a.student_id
                 WHERE 1 = 1`;
    const params = [];

    if (date) {
      query += ' AND a.attendance_date = ?';
      params.push(date);
    }

    if (rollNumber) {
      query += ' AND s.roll_number LIKE ?';
      params.push(`%${rollNumber}%`);
    }

    query += ' ORDER BY a.attendance_date DESC, a.attendance_time DESC';
    const [rows] = await pool.query(query, params);
    return rows;
  },

  async remove(id) {
    const [result] = await pool.query('DELETE FROM attendance WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  async countPresentOn(date) {
    const [rows] = await pool.query(
      "SELECT COUNT(*) AS total FROM attendance WHERE attendance_date = ? AND status = 'Present'",
      [date]
    );
    return rows[0].total;
  }
};
