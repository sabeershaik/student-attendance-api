const router = require('express').Router();
const ctrl = require('../controllers/attendanceController');

router.post('/', ctrl.markAttendance);
router.get('/', ctrl.getAttendance);
router.get('/percentage/:studentId', ctrl.getStudentPercentage);
router.get('/defaulters', ctrl.getDefaulters);

module.exports = router;