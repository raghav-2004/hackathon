const express = require('express');
const router = express.Router();
const religiousPlacesController = require('../controllers/religiousPlacesController');

// Public routes
router.get('/', religiousPlacesController.getAllPlaces);
router.get('/featured', religiousPlacesController.getFeaturedPlaces);
router.get('/category/:category', religiousPlacesController.getPlacesByCategory);
router.get('/search', religiousPlacesController.searchPlaces);
router.get('/nearby', religiousPlacesController.getPlacesNearby);
router.get('/stats', religiousPlacesController.getPlacesStats);
router.get('/:id', religiousPlacesController.getPlaceById);

// Admin routes (protected)
router.post('/', religiousPlacesController.createPlace);
router.put('/:id', religiousPlacesController.updatePlace);
router.delete('/:id', religiousPlacesController.deletePlace);

module.exports = router;
