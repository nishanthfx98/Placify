const mongoose = require('mongoose');

const phaseSchema = new mongoose.Schema(
  {
    phaseNumber: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    durationWeeks: { type: Number, required: true },
    focusCategories: { type: [String], default: [] },
  },
  { _id: false }
);

const roadmapSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    skillLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    durationDays: {
      type: Number,
      required: true,
      min: 7,
      max: 365,
    },
    dailyHours: {
      type: Number,
      required: true,
      min: 0.5,
      max: 14,
    },
    totalEstimatedHours: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    phases: {
      type: [phaseSchema],
      default: [],
    },
    metadata: {
      dsaWeight: { type: Number, default: 40 },
      coreCsWeight: { type: Number, default: 25 },
      systemDesignWeight: { type: Number, default: 15 },
      companyFocusNotes: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

roadmapSchema.index({ user: 1, isActive: 1, createdAt: -1 });

module.exports = mongoose.model('Roadmap', roadmapSchema);
