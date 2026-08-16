import mongoose from 'mongoose';

const quizAttemptSchema = new mongoose.Schema({
  studentId: { type: String, required: true, index: true },
  experimentId: { type: String, required: true },
  experimentTitle: { type: String, required: true },
  subject: { type: String, default: 'Science' },
  questions: [{
    id: Number,
    question: String,
    options: mongoose.Schema.Types.Mixed,
    correctOptionId: String,
    concept: String
  }],
  answers: [{
    questionId: Number,
    selectedOptionId: String,
    isCorrect: Boolean,
    timeTakenSeconds: Number
  }],
  score: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  accuracy: { type: Number },
  concepts: [String],
  durationSeconds: { type: Number, default: 0 },
  language: { type: String, default: 'en' },
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('QuizAttempt', quizAttemptSchema);
