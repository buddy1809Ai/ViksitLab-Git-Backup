import mongoose from 'mongoose';

const resultSchema = new mongoose.Schema(
  {
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    score: { type: Number, required: true },
    correctCount: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    timeSpent: { type: String, default: '3m' }
  },
  { timestamps: true }
);

const Result = mongoose.model('Result', resultSchema);
export default Result;
