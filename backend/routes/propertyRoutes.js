const express = require('express');
const router = express.Router();
const {
  getAllProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  getMyProperties
} = require('../controllers/propertyController');
const {
  uploadPhotos,
  setPrimaryPhoto,
  deletePhoto
} = require('../controllers/photoController');
const { protect, requireAgent } = require('../middleware/authMiddleware');

// Public routes
router.get('/', getAllProperties);
router.get('/:id', getPropertyById);

// Protected routes
router.use(protect);
router.get('/my/properties', getMyProperties);
router.post('/', requireAgent, createProperty);
router.put('/:id', requireAgent, updateProperty);
router.delete('/:id', requireAgent, deleteProperty);

// Photo upload routes
router.post('/:id/photos', requireAgent, uploadPhotos);
router.put('/:id/photos/primary', requireAgent, setPrimaryPhoto);
router.delete('/:id/photos/:photoIndex', requireAgent, deletePhoto);

module.exports = router;