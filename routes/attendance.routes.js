const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendance.controller');
const authenticate = require('../middleware/auth.middleware');

router.use(authenticate);

router.post('/', attendanceController.markPresent);
router.get('/today', attendanceController.getToday);
router.get('/stats', attendanceController.getStats);
router.get('/', attendanceController.getAll);
router.delete('/:id', attendanceController.remove);

module.exports = router;
