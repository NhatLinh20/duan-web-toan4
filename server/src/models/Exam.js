const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['multiple_choice', 'true_false', 'short_answer'],
    required: true
  },
  content: { type: String, required: true },
  options: [{ type: String }],
  correctAnswer: { type: String, required: true }
});

const examSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  grade: { type: Number, min: 6, max: 12, required: true },
  duration: { type: Number, default: 45 }, // minutes
  questions: [questionSchema],
  pdfUrl: { type: String },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Exam', examSchema);
