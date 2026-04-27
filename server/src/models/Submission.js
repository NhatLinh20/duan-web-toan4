const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  exam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  answers: [{
    questionIndex: { type: Number, required: true },
    answer: { type: String, required: true }
  }],
  score: { type: Number, default: 0 },
  totalAutoGraded: { type: Number, default: 0 },
  totalQuestions: { type: Number, default: 0 },
  pendingManualGrade: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Submission', submissionSchema);
