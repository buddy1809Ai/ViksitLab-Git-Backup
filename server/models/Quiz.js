import mongoose from 'mongoose';

const quizSchema = new mongoose.Schema(
  {
    experiment: { type: mongoose.Schema.Types.ObjectId, ref: 'Experiment', required: true },
    questions: [{
      question: { type: String, required: true },
      options: [{ type: String, required: true }],
      correctIdx: { type: Number, required: true }
    }]
  },
  { timestamps: true }
);

const Quiz = mongoose.model('Quiz', quizSchema);
export default Quiz;
