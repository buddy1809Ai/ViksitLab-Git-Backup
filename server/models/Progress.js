import mongoose from 'mongoose';

const progressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    completedCount: { type: Number, default: 0 },
    totalCount: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },
    lastActive: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

const Progress = mongoose.model('Progress', progressSchema);
export default Progress;
