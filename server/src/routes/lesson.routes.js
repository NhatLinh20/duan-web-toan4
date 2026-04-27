const express = require('express');
const router = express.Router();
const { getLessonById, getLessonsByCourse } = require('../controllers/lesson.controller');

router.get('/:id', getLessonById);
router.get('/course/:courseId', getLessonsByCourse);

module.exports = router;
