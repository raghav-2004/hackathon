const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { optionalAuth } = require('../middleware/auth');

// AI-powered features (public routes with optional authentication)
router.get('/health', aiController.aiHealthCheck);
router.post('/recommendations', optionalAuth, aiController.getTempleRecommendations);
router.get('/cultural-context/:templeId', optionalAuth, aiController.getCulturalContext);
router.post('/spiritual-journey', optionalAuth, aiController.getSpiritualJourney);
router.get('/festival-insights', optionalAuth, aiController.getFestivalInsights);

module.exports = router;
