import mongoose from 'mongoose';

const recommendationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    experiment: { type: mongoose.Schema.Types.ObjectId, ref: 'Experiment', required: true },
    type: { type: String, default: 'Lab Simulation' },
    reason: { type: String, required: true },
    difficulty: { type: String, required: true },
    isCompleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

const Recommendation = mongoose.model('Recommendation', recommendationSchema);
export default Recommendation;
