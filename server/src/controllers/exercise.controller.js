const Exercise = require('../models/Exercise');

// @desc    Get exercises by lesson ID
// @route   GET /api/exercises/lesson/:lessonId
// @access  Public (in real app, should be Private)
const getExercisesByLesson = async (req, res) => {
  try {
    // Return exercises without correct answers for the frontend to prevent cheating
    const exercises = await Exercise.find({ lesson: req.params.lessonId })
      .select('-correctAnswer -createdAt -updatedAt -__v');
    res.json(exercises);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// @desc    Submit exercise answers
// @route   POST /api/exercises/submit
// @access  Public (in real app, should be Private)
const submitExercises = async (req, res) => {
  try {
    const { answers } = req.body; // Array of { exerciseId, answer }
    
    let score = 0;
    const results = [];

    for (const item of answers) {
      const exercise = await Exercise.findById(item.exerciseId);
      if (!exercise) continue;

      const isCorrect = exercise.correctAnswer === item.answer;
      if (isCorrect) score += 1;

      results.push({
        exerciseId: item.exerciseId,
        isCorrect,
        correctAnswer: exercise.correctAnswer
      });
    }

    res.json({
      score,
      total: answers.length,
      results
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

module.exports = {
  getExercisesByLesson,
  submitExercises
};
