const ReligiousPlace = require('../models/ReligiousPlace');
const Review = require('../models/Review');

// Get all religious places with filtering and pagination
exports.getAllPlaces = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      state,
      search,
      sortBy = 'name',
      sortOrder = 'asc',
      featured,
      minRating
    } = req.query;

    // Build filter object
    const filter = { isActive: true };
    
    if (category && category !== 'all') {
      filter.category = category;
    }
    
    if (state) {
      filter.state = { $regex: state, $options: 'i' };
    }
    
    if (featured === 'true') {
      filter.featured = true;
    }
    
    if (minRating) {
      filter.rating = { $gte: parseFloat(minRating) };
    }

    // Build search query
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { deity: { $regex: search, $options: 'i' } },
        { state: { $regex: search, $options: 'i' } }
      ];
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const places = await ReligiousPlace.find(filter)
      .sort(sort)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .select('-__v');

    // Get total count for pagination
    const total = await ReligiousPlace.countDocuments(filter);

    // Calculate pagination info
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNext = parseInt(page) < totalPages;
    const hasPrev = parseInt(page) > 1;

    res.status(200).json({
      success: true,
      data: places,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: total,
        hasNext,
        hasPrev,
        nextPage: hasNext ? parseInt(page) + 1 : null,
        prevPage: hasPrev ? parseInt(page) - 1 : null
      }
    });
  } catch (error) {
    console.error('Error fetching places:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch religious places',
      message: error.message
    });
  }
};

// Get a single religious place by ID
exports.getPlaceById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const place = await ReligiousPlace.findById(id);
    
    if (!place) {
      return res.status(404).json({
        success: false,
        error: 'Religious place not found'
      });
    }

    if (!place.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Religious place is not available'
      });
    }

    // Increment visit count
    await place.incrementVisit();

    // Get reviews for this place
    const reviews = await Review.getByPlace(id, { page: 1, limit: 5, sort: '-createdAt' });
    
    // Get average rating
    const ratingStats = await Review.getAverageRating(id);

    res.status(200).json({
      success: true,
      data: {
        ...place.toObject(),
        reviews: reviews,
        ratingStats: ratingStats[0] || { averageRating: 0, totalReviews: 0 }
      }
    });
  } catch (error) {
    console.error('Error fetching place:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch religious place',
      message: error.message
    });
  }
};

// Get featured places
exports.getFeaturedPlaces = async (req, res) => {
  try {
    const places = await ReligiousPlace.getFeatured();
    
    res.status(200).json({
      success: true,
      data: places
    });
  } catch (error) {
    console.error('Error fetching featured places:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch featured places',
      message: error.message
    });
  }
};

// Get places by category
exports.getPlacesByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { limit = 20 } = req.query;
    
    const places = await ReligiousPlace.getByCategory(category, parseInt(limit));
    
    res.status(200).json({
      success: true,
      data: places
    });
  } catch (error) {
    console.error('Error fetching places by category:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch places by category',
      message: error.message
    });
  }
};

// Search places with advanced filters
exports.searchPlaces = async (req, res) => {
  try {
    const {
      query,
      category,
      state,
      minRating,
      maxRating,
      hasParking,
      hasPublicTransport,
      bestTime,
      page = 1,
      limit = 20
    } = req.query;

    // Build search filter
    const filter = { isActive: true };
    
    if (query) {
      filter.$text = { $search: query };
    }
    
    if (category && category !== 'all') {
      filter.category = category;
    }
    
    if (state) {
      filter.state = { $regex: state, $options: 'i' };
    }
    
    if (minRating || maxRating) {
      filter.rating = {};
      if (minRating) filter.rating.$gte = parseFloat(minRating);
      if (maxRating) filter.rating.$lte = parseFloat(maxRating);
    }

    // Execute search
    const places = await ReligiousPlace.find(filter)
      .sort({ score: { $meta: 'textScore' } })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .select('-__v');

    const total = await ReligiousPlace.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: places,
      total,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit))
    });
  } catch (error) {
    console.error('Error searching places:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search places',
      message: error.message
    });
  }
};

// Get places near a location (geospatial search)
exports.getPlacesNearby = async (req, res) => {
  try {
    const { lat, lng, radius = 50, limit = 20 } = req.query;
    
    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        error: 'Latitude and longitude are required'
      });
    }

    const places = await ReligiousPlace.find({
      isActive: true,
      coordinates: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseInt(radius) * 1000 // Convert km to meters
        }
      }
    })
    .limit(parseInt(limit))
    .select('name category state deity image rating coordinates');

    res.status(200).json({
      success: true,
      data: places
    });
  } catch (error) {
    console.error('Error fetching nearby places:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch nearby places',
      message: error.message
    });
  }
};

// Get statistics for religious places
exports.getPlacesStats = async (req, res) => {
  try {
    const stats = await ReligiousPlace.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          totalPlaces: { $sum: 1 },
          totalTemples: { $sum: { $cond: [{ $eq: ['$category', 'temples'] }, 1, 0] } },
          totalGurudwaras: { $sum: { $cond: [{ $eq: ['$category', 'gurudwaras'] }, 1, 0] } },
          totalMosques: { $sum: { $cond: [{ $eq: ['$category', 'mosques'] }, 1, 0] } },
          averageRating: { $avg: '$rating' },
          totalVisits: { $sum: '$visitCount' },
          featuredPlaces: { $sum: { $cond: ['$featured', 1, 0] } }
        }
      }
    ]);

    // Get state-wise distribution
    const stateStats = await ReligiousPlace.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$state',
          count: { $sum: 1 },
          averageRating: { $avg: '$rating' }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: stats[0] || {},
        topStates: stateStats
      }
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch statistics',
      message: error.message
    });
  }
};

// Create a new religious place (Admin only)
exports.createPlace = async (req, res) => {
  try {
    const placeData = req.body;
    
    // Validate required fields
    const requiredFields = ['name', 'category', 'state', 'deity', 'description', 'image'];
    for (const field of requiredFields) {
      if (!placeData[field]) {
        return res.status(400).json({
          success: false,
          error: `${field} is required`
        });
      }
    }

    const place = new ReligiousPlace(placeData);
    await place.save();

    res.status(201).json({
      success: true,
      data: place,
      message: 'Religious place created successfully'
    });
  } catch (error) {
    console.error('Error creating place:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create religious place',
      message: error.message
    });
  }
};

// Update a religious place (Admin only)
exports.updatePlace = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const place = await ReligiousPlace.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!place) {
      return res.status(404).json({
        success: false,
        error: 'Religious place not found'
      });
    }

    res.status(200).json({
      success: true,
      data: place,
      message: 'Religious place updated successfully'
    });
  } catch (error) {
    console.error('Error updating place:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update religious place',
      message: error.message
    });
  }
};

// Delete a religious place (Admin only)
exports.deletePlace = async (req, res) => {
  try {
    const { id } = req.params;
    
    const place = await ReligiousPlace.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!place) {
      return res.status(404).json({
        success: false,
        error: 'Religious place not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Religious place deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting place:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete religious place',
      message: error.message
    });
  }
};
