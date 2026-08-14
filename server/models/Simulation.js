import mongoose from 'mongoose';

const simulationSchema = new mongoose.Schema(
  {
    experiment: { type: mongoose.Schema.Types.ObjectId, ref: 'Experiment', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    parameters: [{
      id: { type: String, required: true },
      name: { type: String, required: true },
      value: { type: Number, required: true },
      unit: { type: String }
    }],
    notes: { type: String }
  },
  { timestamps: true }
);

const Simulation = mongoose.model('Simulation', simulationSchema);
export default Simulation;
