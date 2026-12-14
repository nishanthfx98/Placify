const express = require('express');
const { body, param } = require('express-validator');
const {
  generateRoadmap,
  getRoadmaps,
  getRoadmapById,
  updateRoadmap,
} = require('../controllers/roadmapController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.post(
  '/generate',
  [
    body('company').optional().trim().notEmpty().withMessage('Target company cannot be empty'),
    body('role').optional().trim().notEmpty().withMessage('Target role cannot be empty'),
    body('durationDays')
      .optional()
      .isInt({ min: 7, max: 365 })
      .withMessage('Preparation duration must be between 7 and 365 days'),
    body('dailyHours')
      .optional()
      .isFloat({ min: 0.5, max: 14 })
      .withMessage('Daily preparation hours must be between 0.5 and 14'),
    validateRequest,
  ],
  generateRoadmap
);

router.get('/', getRoadmaps);

router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid roadmap ID'), validateRequest],
  getRoadmapById
);

router.put(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid roadmap ID'), validateRequest],
  updateRoadmap
);

module.exports = router;
