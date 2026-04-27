const express = require('express');
const router = express.Router();
const {
  createExam,
  getExams,
  getExamById,
  submitExam,
  getExamResults
} = require('../controllers/exam.controller');
const { protect, authorize } = require('../middlewares/auth.middleware');
const upload = require('../utils/upload');

// Public or Student routes
router.get('/', getExams);
router.get('/:id', getExamById);
router.post('/:id/submit', protect, submitExam);

// Teacher/Admin routes
router.post('/', protect, authorize('teacher', 'admin'), upload.single('pdf'), createExam);
router.get('/:id/results', protect, authorize('teacher', 'admin'), getExamResults);

module.exports = router;
