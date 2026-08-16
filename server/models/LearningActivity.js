import mongoose from 'mongoose';

const learningActivitySchema = new mongoose.Schema({
  studentId: { type: String, required: true, index: true },
  experimentId: { type: String, required: true },
  experimentTitle: { type: String, required: true },
  subject: { type: String, default: 'Science' },
  eventType: {
    type: String,
    required: true,
    enum: ['EXPERIMENT_OPENED','EXPERIMENT_COMPLETED','AI_QUESTION','AI_HINT','QUIZ_STARTED','QUIZ_COMPLETED','REPORT_GENERATED','VOICE_INTERACTION']
  },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  language: { type: String, default: 'en' },
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('LearningActivity', learningActivitySchema);
