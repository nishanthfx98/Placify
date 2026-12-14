const express = require('express');
const { getReadiness, getReadinessHistory } = require('../controllers/readinessController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getReadiness);
router.get('/history', getReadinessHistory);

module.exports = router;
