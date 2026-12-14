const mongoose = require('mongoose');

const preparationSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    roadmap: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Roadmap',
      default: null,
    },
    topic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      default: null,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    durationMinutes: {
      type: Number,
      required: [true, 'Session duration in minutes is required'],
      min: [5, 'Session duration must be at least 5 minutes'],
      max: [720, 'Session duration cannot exceed 12 hours'],
    },
    problemsSolved: {
      type: Number,
      min: 0,
      default: 0,
    },
    difficultyMix: {
      easy: { type: Number, min: 0, default: 0 },
      medium: { type: Number, min: 0, default: 0 },
      hard: { type: Number, min: 0, default: 0 },
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
    },
    focusRating: {
      type: Number,
      min: 1,
      max: 5,
      default: 4,
    },
  },
  { timestamps: true }
);

preparationSessionSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('PreparationSession', preparationSessionSchema);
