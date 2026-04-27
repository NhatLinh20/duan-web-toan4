const Exam = require('../models/Exam');
const Submission = require('../models/Submission');
const upload = require('../utils/upload');

// @desc    Create a new exam
// @route   POST /api/exams
// @access  Teacher/Admin
const createExam = async (req, res) => {
  try {
    const { title, description, grade, duration, questions } = req.body;

    const parsedQuestions = typeof questions === 'string' ? JSON.parse(questions) : questions;

    const exam = await Exam.create({
      title,
      description,
      grade: Number(grade),
      duration: Number(duration),
      questions: parsedQuestions,
      pdfUrl: req.file ? `/uploads/${req.file.filename}` : undefined,
      createdBy: req.user._id
    });

    res.status(201).json(exam);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi tạo đề thi', error: error.message });
  }
};

// @desc    Get all exams (no answers)
// @route   GET /api/exams
// @access  Public
const getExams = async (req, res) => {
  try {
    const exams = await Exam.find({})
      .select('-questions.correctAnswer')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    // Add question count to response
    const result = exams.map(e => ({
      ...e.toObject(),
      questionCount: e.questions.length
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// @desc    Get exam by ID for taking (no correct answers)
// @route   GET /api/exams/:id
// @access  Public
const getExamById = async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id)
      .select('-questions.correctAnswer')
      .populate('createdBy', 'name');

    if (!exam) {
      return res.status(404).json({ message: 'Không tìm thấy đề thi' });
    }

    res.json(exam);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// @desc    Submit exam answers
// @route   POST /api/exams/:id/submit
// @access  Private (Student)
const submitExam = async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) {
      return res.status(404).json({ message: 'Không tìm thấy đề thi' });
    }

    const { answers } = req.body; // Array of { questionIndex, answer }

    const TRUE_FALSE_PARTIAL_SCORE = {
      1: 0.1,
      2: 0.25,
      3: 0.5,
      4: 1
    };
    const getQuestionMaxScore = (question) => {
      if (question.type === 'multiple_choice') return 0.25;
      if (question.type === 'true_false') return 1;
      if (question.type === 'short_answer') return 0.5;
      return 0;
    };
    const roundScore = (value) => Math.round(value * 100) / 100;

    let score = 0;
    const totalAutoGraded = roundScore(
      exam.questions.reduce((total, question) => total + getQuestionMaxScore(question), 0)
    );

    const answersByIndex = new Map((answers || []).map(a => [Number(a.questionIndex), a.answer]));

    const results = exam.questions.map((question, questionIndex) => {
      const answer = answersByIndex.has(questionIndex) ? answersByIndex.get(questionIndex) : '';
      const maxScore = getQuestionMaxScore(question);

      if (question.type === 'multiple_choice') {
        // Answer is a letter: A, B, C, D
        const isCorrect = answer === question.correctAnswer;
        const earnedScore = isCorrect ? 0.25 : 0;
        score += earnedScore;
        return { questionIndex, answer, isCorrect, correctAnswer: question.correctAnswer, earnedScore, maxScore };
      }

      if (question.type === 'true_false') {
        // Answer is JSON string: {"0":"Đúng","1":"Sai",...}
        try {
          const studentAns = typeof answer === 'string' ? JSON.parse(answer || '{}') : (answer || {});
          const correctAns = typeof question.correctAnswer === 'string' ? JSON.parse(question.correctAnswer) : question.correctAnswer;
          const matchedCount = Object.keys(correctAns).filter(key => studentAns[key] === correctAns[key]).length;
          const earnedScore = TRUE_FALSE_PARTIAL_SCORE[matchedCount] || 0;
          const isCorrect = matchedCount === 4;
          score += earnedScore;
          return { questionIndex, answer, isCorrect, correctAnswer: question.correctAnswer, earnedScore, maxScore, matchedCount };
        } catch {
          return { questionIndex, answer, isCorrect: false, correctAnswer: question.correctAnswer, earnedScore: 0, maxScore, matchedCount: 0 };
        }
      }

      if (question.type === 'short_answer') {
        // Auto-grade: trim + case-insensitive compare
        const studentAns = (answer || '').toString().trim().toLowerCase();
        const correctAns = (question.correctAnswer || '').toString().trim().toLowerCase();
        const isCorrect = studentAns === correctAns;
        const earnedScore = isCorrect ? 0.5 : 0;
        score += earnedScore;
        return { questionIndex, answer, isCorrect, correctAnswer: question.correctAnswer, earnedScore, maxScore };
      }

      return { questionIndex, answer, isCorrect: false, correctAnswer: question.correctAnswer, earnedScore: 0, maxScore };
    });
    score = roundScore(score);

    const submission = await Submission.create({
      exam: exam._id,
      student: req.user._id,
      answers,
      score,
      totalAutoGraded,
      totalQuestions: exam.questions.length,
      pendingManualGrade: false
    });

    res.json({
      submissionId: submission._id,
      score,
      totalAutoGraded,
      totalQuestions: exam.questions.length,
      pendingManualGrade: false,
      results
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi nộp bài', error: error.message });
  }
};

// @desc    Get submissions for an exam (teacher view)
// @route   GET /api/exams/:id/results
// @access  Teacher/Admin
const getExamResults = async (req, res) => {
  try {
    const submissions = await Submission.find({ exam: req.params.id })
      .populate('student', 'name email')
      .sort({ createdAt: -1 });

    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

module.exports = {
  createExam,
  getExams,
  getExamById,
  submitExam,
  getExamResults,
  upload
};
