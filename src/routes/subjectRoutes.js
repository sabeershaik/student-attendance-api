const router = require('express').Router();
const ctrl = require('../controllers/subjectController');

router.post('/', ctrl.createSubject);
router.get('/', ctrl.getSubjects);

module.exports = router;