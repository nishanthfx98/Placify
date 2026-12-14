const mongoose = require('mongoose');

const userProgressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    roadmap: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Roadmap',
      required: true,
    },
    topic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      required: true,
    },
    status: {
      type: String,
      enum: ['not_started', 'in_progress', 'completed'],
      default: 'not_started',
    },
    proficiency: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    problemsSolved: {
      type: Number,
      min: 0,
      default: 0,
    },
    hoursSpent: {
      type: Number,
      min: 0,
      default: 0,
    },
    notes: {
      type: String,
      default: '',
      maxlength: [4000, 'Notes cannot exceed 4000 characters'],
    },
    completedAt: {
      type: Date,
      default: null,
    },
    lastPracticedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

userProgressSchema.index({ user: 1, topic: 1 }, { unique: true });
userProgressSchema.index({ user: 1, roadmap: 1, status: 1 });

module.exports = mongoose.model('UserProgress', userProgressSchema);
