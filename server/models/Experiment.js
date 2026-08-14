import mongoose from 'mongoose';

const experimentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
    duration: { type: String, default: '20 mins' },
    objective: { type: String, required: true },
    theory: { type: String, required: true },
    procedure: [{ type: String }],
    modelPath: { type: String, required: true }
  },
  { timestamps: true }
);

const Experiment = mongoose.model('Experiment', experimentSchema);
export default Experiment;
