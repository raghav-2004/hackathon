const mongoose = require('mongoose');

const religiousPlaceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Place name is required'],
    trim: true,
    maxlength: [200, 'Name cannot exceed 200 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['temples', 'gurudwaras', 'mosques', 'churches', 'buddhist'],
    default: 'temples'
  },
  state: {
    type: String,
    required: [true, 'State is required'],
    trim: true
  },
  deity: {
    type: String,
    required: [true, 'Deity/Saint information is required'],
    trim: true
  },
  established: {
    type: String,
    required: [true, 'Establishment information is required']
  },
  significance: {
    type: String,
    required: [true, 'Religious significance is required'],
    maxlength: [500, 'Significance cannot exceed 500 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  image: {
    type: String,
    required: [true, 'Image URL is required'],
    validate: {
      validator: function(v) {
        return /^https?:\/\/.+/.test(v);
      },
      message: 'Image must be a valid URL'
    }
  },
  festivals: [{
    type: String,
    trim: true
  }],
  bestTime: {
    type: String,
    required: [true, 'Best time to visit is required']
  },
  timings: {
    type: String,
    required: [true, 'Temple timings are required']
  },
  architecture: {
    type: String,
    required: [true, 'Architecture description is required']
  },
  legends: {
    type: String,
    required: [true, 'Legends and stories are required']
  },
  rituals: [{
    type: String,
    trim: true
  }],
  nearbyAttractions: [{
    type: String,
    trim: true
  }],
  rating: {
    type: Number,
    default: 0,
    min: [0, 'Rating cannot be less than 0'],
    max: [5, 'Rating cannot exceed 5']
  },
  reviews: {
    type: Number,
    default: 0,
    min: [0, 'Review count cannot be negative']
  },
  coordinates: {
    lat: {
      type: Number,
      required: [true, 'Latitude is required'],
      min: [-90, 'Latitude must be between -90 and 90'],
      max: [90, 'Latitude must be between -90 and 90']
    },
    lng: {
      type: Number,
      required: [true, 'Longitude is required'],
      min: [-180, 'Longitude must be between -180 and 180'],
      max: [180, 'Longitude must be between -180 and 180']
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  featured: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true
  }],
  visitCount: {
    type: Number,
    default: 0
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for average rating
religiousPlaceSchema.virtual('averageRating').get(function() {
  return this.rating || 0;
});

// Indexes for better performance
religiousPlaceSchema.index({ category: 1, state: 1 });
religiousPlaceSchema.index({ coordinates: '2dsphere' });
religiousPlaceSchema.index({ name: 'text', description: 'text', deity: 'text' });
religiousPlaceSchema.index({ featured: 1, isActive: 1 });

// Pre-save middleware to update lastUpdated
religiousPlaceSchema.pre('save', function(next) {
  this.lastUpdated = new Date();
  next();
});

// Static method to get featured places
religiousPlaceSchema.statics.getFeatured = function() {
  return this.find({ featured: true, isActive: true })
    .select('name category state deity image rating reviews')
    .sort({ rating: -1, reviews: -1 })
    .limit(10);
};

// Static method to get places by category
religiousPlaceSchema.statics.getByCategory = function(category) {
  return this.find({ category, isActive: true })
    .select('name state deity image rating reviews significance')
    .sort({ rating: -1, name: 1 });
};

// Instance method to increment visit count
religiousPlaceSchema.methods.incrementVisit = function() {
  this.visitCount += 1;
  return this.save();
};

module.exports = mongoose.model('ReligiousPlace', religiousPlaceSchema);
