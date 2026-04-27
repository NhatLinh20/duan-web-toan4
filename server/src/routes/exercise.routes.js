const express = require('express');
const router = express.Router();
const { getExercisesByLesson, submitExercises } = require('../controllers/exercise.controller');

router.get('/lesson/:lessonId', getExercisesByLesson);
router.post('/submit', submitExercises);

module.exports = router;
