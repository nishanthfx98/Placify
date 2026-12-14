const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
    category: { type: String, default: 'General' },
  },
  { _id: false }
);

const readinessHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    overallScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    categoryScores: {
      dsa: { type: Number, min: 0, max: 100, default: 0 },
      coreCs: { type: Number, min: 0, max: 100, default: 0 },
      problemSolving: { type: Number, min: 0, max: 100, default: 0 },
      roadmapCompletion: { type: Number, min: 0, max: 100, default: 0 },
      consistency: { type: Number, min: 0, max: 100, default: 0 },
    },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    recommendations: { type: [recommendationSchema], default: [] },
  },
  { timestamps: true }
);

readinessHistorySchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('ReadinessHistory', readinessHistorySchema);
