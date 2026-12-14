const express = require('express');
const { body } = require('express-validator');
const { createSession, getSessions } = require('../controllers/sessionController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('durationMinutes')
      .isInt({ min: 5, max: 720 })
      .withMessage('Duration must be between 5 and 720 minutes'),
    body('problemsSolved')
      .optional()
      .isInt({ min: 0, max: 200 })
      .withMessage('Problems solved must be 0 or greater'),
    body('topicId').optional({ nullable: true, checkFalsy: true }).isMongoId().withMessage('Invalid topicId'),
    validateRequest,
  ],
  createSession
);

router.get('/', getSessions);

module.exports = router;
