const Review = require('../models/Review');
const ReligiousPlace = require('../models/ReligiousPlace');
const User = require('../models/User');

// Get reviews for a specific place
exports.getReviewsByPlace = async (req, res) => {
  try {
    const { placeId } = req.params;
    const { page = 1, limit = 10, sort = '-createdAt' } = req.query;

    // Verify place exists
    const place = await ReligiousPlace.findById(placeId);
    if (!place) {
      return res.status(404).json({
        success: false,
        error: 'Religious place not found'
      });
    }

    const reviews = await Review.getByPlace(placeId, {
      page: parseInt(page),
      limit: parseInt(limit),
      sort
    });

    // Get total count for pagination
    const total = await Review.countDocuments({ 
      religiousPlace: placeId, 
      isActive: true 
    });

    res.status(200).json({
      success: true,
      data: reviews,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        hasNext: parseInt(page) < Math.ceil(total / parseInt(limit)),
        hasPrev: parseInt(page) > 1
      }
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch reviews',
      message: error.message
    });
  }
};

// Create a new review
exports.createReview = async (req, res) => {
  try {
    const { placeId, rating, title, content, experience, crowdLevel, bestTimeToVisit, accessibility, tips, tags } = req.body;
    const userId = req.user.userId;

    // Verify place exists
    const place = await ReligiousPlace.findById(placeId);
    if (!place) {
      return res.status(404).json({
        success: false,
        error: 'Religious place not found'
      });
    }

    // Check if user already reviewed this place
    const existingReview = await Review.findOne({
      user: userId,
      religiousPlace: placeId
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        error: 'You have already reviewed this place'
      });
    }

    // Create review
    const review = new Review({
      user: userId,
      religiousPlace: placeId,
      rating,
      title,
      content,
      experience,
      crowdLevel,
      bestTimeToVisit,
      accessibility,
      tips,
      tags
    });

    await review.save();

    // Update place rating and review count
    const ratingStats = await Review.getAverageRating(placeId);
    if (ratingStats[0]) {
      await ReligiousPlace.findByIdAndUpdate(placeId, {
        rating: ratingStats[0].averageRating,
        reviews: ratingStats[0].totalReviews
      });
    }

    // Increment user stats
    await User.findByIdAndUpdate(userId, {
      $inc: { 'stats.reviewsPosted': 1 }
    });

    // Populate user info for response
    await review.populate('user', 'username firstName lastName avatar');

    res.status(201).json({
      success: true,
      message: 'Review created successfully',
      data: review
    });
  } catch (error) {
    console.error('Error creating review:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create review',
      message: error.message
    });
  }
};

// Update a review
exports.updateReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const updateData = req.body;
    const userId = req.user.userId;

    // Find review and verify ownership
    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found'
      });
    }

    if (review.user.toString() !== userId) {
      return res.status(403).json({
        success: false,
        error: 'You can only update your own reviews'
      });
    }

    // Update review
    const updatedReview = await Review.findByIdAndUpdate(
      reviewId,
      updateData,
      { new: true, runValidators: true }
    ).populate('user', 'username firstName lastName avatar');

    // Update place rating if rating changed
    if (updateData.rating) {
      const ratingStats = await Review.getAverageRating(review.religiousPlace);
      if (ratingStats[0]) {
        await ReligiousPlace.findByIdAndUpdate(review.religiousPlace, {
          rating: ratingStats[0].averageRating,
          reviews: ratingStats[0].totalReviews
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Review updated successfully',
      data: updatedReview
    });
  } catch (error) {
    console.error('Error updating review:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update review',
      message: error.message
    });
  }
};

// Delete a review
exports.deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user.userId;

    // Find review and verify ownership
    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found'
      });
    }

    if (review.user.toString() !== userId) {
      return res.status(403).json({
        success: false,
        error: 'You can only delete your own reviews'
      });
    }

    // Soft delete (mark as inactive)
    review.isActive = false;
    await review.save();

    // Update place rating and review count
    const ratingStats = await Review.getAverageRating(review.religiousPlace);
    if (ratingStats[0]) {
      await ReligiousPlace.findByIdAndUpdate(review.religiousPlace, {
        rating: ratingStats[0].averageRating,
        reviews: ratingStats[0].totalReviews
      });
    } else {
      // No more reviews, reset to default
      await ReligiousPlace.findByIdAndUpdate(review.religiousPlace, {
        rating: 0,
        reviews: 0
      });
    }

    // Decrement user stats
    await User.findByIdAndUpdate(userId, {
      $inc: { 'stats.reviewsPosted': -1 }
    });

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete review',
      message: error.message
    });
  }
};

// Mark review as helpful
exports.markHelpful = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user.userId;

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found'
      });
    }

    await review.markHelpful(userId);

    res.status(200).json({
      success: true,
      message: 'Review marked as helpful',
      data: { helpfulCount: review.helpful.count }
    });
  } catch (error) {
    if (error.message === 'User has already marked this review as helpful') {
      return res.status(400).json({
        success: false,
        error: 'You have already marked this review as helpful'
      });
    }
    
    console.error('Error marking review helpful:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to mark review as helpful',
      message: error.message
    });
  }
};

// Remove helpful mark
exports.removeHelpful = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user.userId;

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found'
      });
    }

    await review.removeHelpful(userId);

    res.status(200).json({
      success: true,
      message: 'Helpful mark removed',
      data: { helpfulCount: review.helpful.count }
    });
  } catch (error) {
    if (error.message === 'User has not marked this review as helpful') {
      return res.status(400).json({
        success: false,
        error: 'You have not marked this review as helpful'
      });
    }
    
    console.error('Error removing helpful mark:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to remove helpful mark',
      message: error.message
    });
  }
};

// Report a review
exports.reportReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { reason } = req.body;
    const userId = req.user.userId;

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({
        success: false,
        error: 'Review not found'
      });
    }

    await review.report(userId, reason);

    res.status(200).json({
      success: true,
      message: 'Review reported successfully'
    });
  } catch (error) {
    if (error.message === 'User has already reported this review') {
      return res.status(400).json({
        success: false,
        error: 'You have already reported this review'
      });
    }
    
    console.error('Error reporting review:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to report review',
      message: error.message
    });
  }
};

// Get top helpful reviews
exports.getTopHelpfulReviews = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const reviews = await Review.getTopHelpful(parseInt(limit));
    
    res.status(200).json({
      success: true,
      data: reviews
    });
  } catch (error) {
    console.error('Error fetching top helpful reviews:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch top helpful reviews',
      message: error.message
    });
  }
};
