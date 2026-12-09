const router = require('express').Router();
const ctrl = require('../controllers/studentController');

router.post('/', ctrl.registerStudent);
router.get('/', ctrl.getStudents);
router.patch('/:id', ctrl.updateStudent);
router.delete('/:id', ctrl.deleteStudent);

module.exports = router;