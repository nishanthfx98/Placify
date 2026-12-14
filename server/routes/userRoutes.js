const express = require('express');
const { body } = require('express-validator');
const { getProfile, updateProfile } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/profile', getProfile);

router.put(
  '/profile',
  [
    body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters'),
    body('graduationYear')
      .optional()
      .isInt({ min: 2020, max: 2035 })
      .withMessage('Graduation year must be between 2020 and 2035'),
    body('dailyAvailableHours')
      .optional()
      .isFloat({ min: 0.5, max: 14 })
      .withMessage('Daily hours must be between 0.5 and 14'),
    validateRequest,
  ],
  updateProfile
);

module.exports = router;
