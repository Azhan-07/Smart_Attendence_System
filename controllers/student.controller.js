const Student = require('../models/student.model');

exports.getAll = async (req, res, next) => {
  try {
    const search = req.query.search;
    const students = await Student.findAll(search);
    res.json(students);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    res.json(student);
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { roll_number, name, department, semester } = req.body;

    if (!roll_number || !name || !department || !semester) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const existing = await Student.findByRollNumber(roll_number.trim());
    if (existing) {
      return res.status(409).json({ message: `Roll number '${roll_number}' already exists.` });
    }

    const student = await Student.create({
      roll_number: roll_number.trim(),
      name: name.trim(),
      department: department.trim(),
      semester: semester.trim()
    });

    res.status(201).json({ message: 'Student added successfully.', student });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { roll_number, name, department, semester } = req.body;

    if (!roll_number || !name || !department || !semester) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const existing = await Student.findByRollNumber(roll_number.trim());
    if (existing && existing.id != req.params.id) {
      return res.status(409).json({ message: `Roll number '${roll_number}' already exists.` });
    }

    const updated = await Student.update(req.params.id, {
      roll_number: roll_number.trim(),
      name: name.trim(),
      department: department.trim(),
      semester: semester.trim()
    });

    res.json({ message: 'Student updated successfully.', student: updated });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const deleted = await Student.remove(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    res.json({ message: 'Student deleted successfully.' });
  } catch (err) {
    next(err);
  }
};
