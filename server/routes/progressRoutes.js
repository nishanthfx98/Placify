const express = require('express');
const { body, param } = require('express-validator');
const {
  getProgress,
  upsertProgress,
  updateProgressById,
} = require('../controllers/progressController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getProgress);

router.post(
  '/',
  [
    body('topicId').isMongoId().withMessage('Valid topicId is required'),
    body('status')
      .optional()
      .isIn(['not_started', 'in_progress', 'completed'])
      .withMessage('Invalid progress status'),
    body('proficiency')
      .optional()
      .isFloat({ min: 0, max: 100 })
      .withMessage('Proficiency must be between 0 and 100'),
    validateRequest,
  ],
  upsertProgress
);

router.put(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid progress ID'),
    body('status')
      .optional()
      .isIn(['not_started', 'in_progress', 'completed'])
      .withMessage('Invalid progress status'),
    body('proficiency')
      .optional()
      .isFloat({ min: 0, max: 100 })
      .withMessage('Proficiency must be between 0 and 100'),
    validateRequest,
  ],
  updateProgressById
);

module.exports = router;
