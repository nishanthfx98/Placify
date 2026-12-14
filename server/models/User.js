const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const onboardingPreferencesSchema = new mongoose.Schema(
  {
    targetCompany: { type: String, trim: true, default: 'Amazon' },
    targetRole: { type: String, trim: true, default: 'SDE-1' },
    preparationDurationDays: { type: Number, min: 7, max: 365, default: 60 },
    preparationDurationLabel: { type: String, default: '2 months' },
    programmingLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    dsaProficiency: { type: Number, min: 0, max: 100, default: 40 },
    coreSubjects: {
      dbms: { type: Number, min: 0, max: 100, default: 40 },
      os: { type: Number, min: 0, max: 100, default: 40 },
      cn: { type: Number, min: 0, max: 100, default: 40 },
    },
    oopProficiency: { type: Number, min: 0, max: 100, default: 50 },
    primaryLanguages: { type: [String], default: ['JavaScript', 'C++'] },
    dailyHours: { type: Number, min: 0.5, max: 14, default: 2.5 },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    college: {
      type: String,
      trim: true,
      default: '',
      maxlength: [120, 'College name cannot exceed 120 characters'],
    },
    graduationYear: {
      type: Number,
      min: [2020, 'Graduation year must be 2020 or later'],
      max: [2035, 'Graduation year cannot exceed 2035'],
      default: new Date().getFullYear() + 1,
    },
    targetCompanies: {
      type: [String],
      default: ['Amazon'],
    },
    targetRole: {
      type: String,
      trim: true,
      default: 'SDE-1',
    },
    currentSkillLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    dailyAvailableHours: {
      type: Number,
      min: 0.5,
      max: 14,
      default: 2,
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
    onboardingPreferences: {
      type: onboardingPreferencesSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function matchPassword(enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
