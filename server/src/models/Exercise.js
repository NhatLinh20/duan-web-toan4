const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema({
  lesson: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
  question: { type: String, required: true },
  options: [{ type: String }], // Array of options for multiple choice
  correctAnswer: { type: String, required: true },
  type: { type: String, enum: ['multiple_choice', 'essay'], default: 'multiple_choice' }
}, { timestamps: true });

module.exports = mongoose.model('Exercise', exerciseSchema);
