const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { authenticateToken } = require('../middleware/auth');

// Public routes
router.get('/place/:placeId', reviewController.getReviewsByPlace);
router.get('/top-helpful', reviewController.getTopHelpfulReviews);

// Protected routes (require authentication)
router.post('/', authenticateToken, reviewController.createReview);
router.put('/:reviewId', authenticateToken, reviewController.updateReview);
router.delete('/:reviewId', authenticateToken, reviewController.deleteReview);
router.post('/:reviewId/helpful', authenticateToken, reviewController.markHelpful);
router.delete('/:reviewId/helpful', authenticateToken, reviewController.removeHelpful);
router.post('/:reviewId/report', authenticateToken, reviewController.reportReview);

module.exports = router;
