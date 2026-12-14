const express = require('express');
const {
  getDashboard,
  getPerformance,
  getAnalyticsReadiness,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/dashboard', getDashboard);
router.get('/performance', getPerformance);
router.get('/readiness', getAnalyticsReadiness);

module.exports = router;
