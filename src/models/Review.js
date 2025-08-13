const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  religiousPlace: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ReligiousPlace',
    required: [true, 'Religious place is required']
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  title: {
    type: String,
    required: [true, 'Review title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  content: {
    type: String,
    required: [true, 'Review content is required'],
    trim: true,
    minlength: [10, 'Review must be at least 10 characters'],
    maxlength: [1000, 'Review cannot exceed 1000 characters']
  },
  visitDate: {
    type: Date,
    default: Date.now
  },
  photos: [{
    url: {
      type: String,
      required: true,
      validate: {
        validator: function(v) {
          return /^https?:\/\/.+/.test(v);
        },
        message: 'Photo must be a valid URL'
      }
    },
    caption: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  helpful: {
    count: {
      type: Number,
      default: 0
    },
    users: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  tags: [{
    type: String,
    trim: true,
    enum: ['spiritual', 'architecture', 'crowd', 'cleanliness', 'accessibility', 'photography', 'peaceful', 'historical']
  }],
  experience: {
    type: String,
    enum: ['excellent', 'very-good', 'good', 'average', 'poor'],
    required: [true, 'Experience rating is required']
  },
  crowdLevel: {
    type: String,
    enum: ['very-crowded', 'crowded', 'moderate', 'less-crowded', 'peaceful'],
    required: [true, 'Crowd level is required']
  },
  bestTimeToVisit: {
    type: String,
    enum: ['early-morning', 'morning', 'afternoon', 'evening', 'night'],
    required: [true, 'Best time to visit is required']
  },
  accessibility: {
    wheelchair: { type: Boolean, default: false },
    elderly: { type: Boolean, default: false },
    children: { type: Boolean, default: false },
    parking: { type: Boolean, default: false },
    publicTransport: { type: Boolean, default: false }
  },
  tips: [{
    type: String,
    trim: true,
    maxlength: [200, 'Tip cannot exceed 200 characters']
  }],
  reportCount: {
    type: Number,
    default: 0
  },
  reportedBy: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reason: {
      type: String,
      enum: ['inappropriate', 'spam', 'fake', 'offensive', 'other']
    },
    reportedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for helpful percentage
reviewSchema.virtual('helpfulPercentage').get(function() {
  if (this.helpful.users.length === 0) return 0;
  return Math.round((this.helpful.count / this.helpful.users.length) * 100);
});

// Indexes for better performance
reviewSchema.index({ religiousPlace: 1, createdAt: -1 });
reviewSchema.index({ user: 1, createdAt: -1 });
reviewSchema.index({ rating: 1, createdAt: -1 });
reviewSchema.index({ isActive: 1, isVerified: 1 });
reviewSchema.index({ 'helpful.count': -1 });

// Compound index for unique user-place combination
reviewSchema.index({ user: 1, religiousPlace: 1 }, { unique: true });

// Pre-save middleware to update helpful count
reviewSchema.pre('save', function(next) {
  this.helpful.count = this.helpful.users.length;
  next();
});

// Static method to get reviews by place
reviewSchema.statics.getByPlace = function(placeId, options = {}) {
  const { page = 1, limit = 10, sort = '-createdAt', filter = {} } = options;
  
  return this.find({ religiousPlace: placeId, isActive: true, ...filter })
    .populate('user', 'username firstName lastName avatar')
    .sort(sort)
    .limit(limit)
    .skip((page - 1) * limit);
};

// Static method to get average rating for a place
reviewSchema.statics.getAverageRating = function(placeId) {
  return this.aggregate([
    { $match: { religiousPlace: placeId, isActive: true } },
    {
      $group: {
        _id: null,
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 },
        ratingDistribution: {
          $push: '$rating'
        }
      }
    }
  ]);
};

// Static method to get top helpful reviews
reviewSchema.statics.getTopHelpful = function(limit = 10) {
  return this.find({ isActive: true, isVerified: true })
    .populate('user', 'username firstName lastName avatar')
    .populate('religiousPlace', 'name category state image')
    .sort({ 'helpful.count': -1, createdAt: -1 })
    .limit(limit);
};

// Instance method to mark review as helpful
reviewSchema.methods.markHelpful = function(userId) {
  if (!this.helpful.users.includes(userId)) {
    this.helpful.users.push(userId);
    this.helpful.count = this.helpful.users.length;
    return this.save();
  }
  throw new Error('User has already marked this review as helpful');
};

// Instance method to remove helpful mark
reviewSchema.methods.removeHelpful = function(userId) {
  const index = this.helpful.users.indexOf(userId);
  if (index > -1) {
    this.helpful.users.splice(index, 1);
    this.helpful.count = this.helpful.users.length;
    return this.save();
  }
  throw new Error('User has not marked this review as helpful');
};

// Instance method to report review
reviewSchema.methods.report = function(userId, reason) {
  const existingReport = this.reportedBy.find(report => report.user.toString() === userId.toString());
  
  if (existingReport) {
    throw new Error('User has already reported this review');
  }
  
  this.reportedBy.push({ user: userId, reason });
  this.reportCount += 1;
  return this.save();
};

module.exports = mongoose.model('Review', reviewSchema);
