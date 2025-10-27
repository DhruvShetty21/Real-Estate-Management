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
const { protect, requireAgent } = require('../middleware/authMiddleware');

// Public routes
router.get('/', getAllProperties);

// ⚠️ IMPORTANT: Specific routes must come BEFORE parameter routes
router.get('/my-properties', protect, getMyProperties); // This comes FIRST

// Parameter routes (must come after specific routes)
router.get('/:id', getPropertyById); // This comes AFTER

// Protected routes (except delete)
router.use(protect);
router.post('/', requireAgent, createProperty);
router.put('/:id', requireAgent, updateProperty);

// Make DELETE route public (remove authentication)
router.delete('/:id', deleteProperty);

module.exports = router;