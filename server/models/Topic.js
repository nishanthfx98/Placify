const mongoose = require('mongoose');

const TOPIC_CATEGORIES = [
  'Data Structures and Algorithms',
  'Problem Solving',
  'Object-Oriented Programming',
  'DBMS',
  'Operating Systems',
  'Computer Networks',
  'System Design fundamentals',
  'Company-specific interview preparation',
  'HR and behavioral interviews',
];

const problemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
    platform: { type: String, default: 'LeetCode' },
    url: { type: String, default: '' },
  },
  { _id: false }
);

const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    type: { type: String, enum: ['Article', 'Video', 'Docs', 'Guide'], default: 'Article' },
    url: { type: String, default: '' },
  },
  { _id: false }
);

const topicSchema = new mongoose.Schema(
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
      required: true,
      index: true,
    },
    phaseNumber: { type: Number, required: true },
    phaseTitle: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: TOPIC_CATEGORIES,
      required: true,
    },
    subtopics: { type: [String], default: [] },
    priority: {
      type: String,
      enum: ['Critical', 'High', 'Medium', 'Low'],
      default: 'High',
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    estimatedHours: { type: Number, required: true, min: 0.5 },
    recommendedProblems: { type: [problemSchema], default: [] },
    resources: { type: [resourceSchema], default: [] },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

topicSchema.index({ roadmap: 1, order: 1 });
topicSchema.index({ user: 1, category: 1 });

const Topic = mongoose.model('Topic', topicSchema);
Topic.CATEGORIES = TOPIC_CATEGORIES;

module.exports = Topic;
