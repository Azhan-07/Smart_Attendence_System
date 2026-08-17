const pool = require('../db/pool');

module.exports = {
  async findAll(search) {
    let query = 'SELECT * FROM students';
    const params = [];

    if (search) {
      query += ' WHERE roll_number LIKE ? OR name LIKE ? OR department LIKE ? OR semester LIKE ?';
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }

    query += ' ORDER BY created_at DESC';
    const [rows] = await pool.query(query, params);
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM students WHERE id = ?', [id]);
    return rows[0];
  },

  async findByRollNumber(rollNumber) {
    const [rows] = await pool.query('SELECT * FROM students WHERE roll_number = ?', [rollNumber]);
    return rows[0];
  },

  async create(student) {
    const [result] = await pool.query(
      'INSERT INTO students (roll_number, name, department, semester) VALUES (?, ?, ?, ?)',
      [student.roll_number, student.name, student.department, student.semester]
    );
    return this.findById(result.insertId);
  },

  async update(id, student) {
    await pool.query(
      'UPDATE students SET roll_number = ?, name = ?, department = ?, semester = ? WHERE id = ?',
      [student.roll_number, student.name, student.department, student.semester, id]
    );
    return this.findById(id);
  },

  async remove(id) {
    const [result] = await pool.query('DELETE FROM students WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  async count() {
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM students');
    return rows[0].total;
  }
};
