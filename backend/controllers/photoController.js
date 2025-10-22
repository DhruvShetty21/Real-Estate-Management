const Property = require('../models/Property');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/properties/';
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'property-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// @desc    Upload property photos
// @route   POST /api/properties/:id/photos
// @access  Private (Agent only)
exports.uploadPhotos = [
  upload.array('photos', 10), // Max 10 photos
  async (req, res) => {
    try {
      const property = await Property.findById(req.params.id);

      if (!property) {
        // Clean up uploaded files if property not found
        if (req.files) {
          req.files.forEach(file => {
            fs.unlinkSync(file.path);
          });
        }
        return res.status(404).json({
          success: false,
          message: 'Property not found'
        });
      }

      // Check if user owns the property
      if (property.listedBy.toString() !== req.user.id) {
        // Clean up uploaded files if not authorized
        if (req.files) {
          req.files.forEach(file => {
            fs.unlinkSync(file.path);
          });
        }
        return res.status(403).json({
          success: false,
          message: 'Not authorized to upload photos for this property'
        });
      }

      // Process uploaded files
      const newImages = req.files.map(file => ({
        url: `/uploads/properties/${file.filename}`,
        caption: req.body.captions ? req.body.captions[req.files.indexOf(file)] : '',
        isPrimary: false
      }));

      // Add new images to property
      property.images.push(...newImages);
      await property.save();

      await property.populate('listedBy', 'name email phone role');

      res.status(200).json({
        success: true,
        message: 'Photos uploaded successfully',
        data: property
      });

    } catch (error) {
      console.error('Upload photos error:', error);
      
      // Clean up uploaded files on error
      if (req.files) {
        req.files.forEach(file => {
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error uploading photos',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
];

// @desc    Set primary photo
// @route   PUT /api/properties/:id/photos/primary
// @access  Private (Agent only)
exports.setPrimaryPhoto = async (req, res) => {
  try {
    const { photoIndex } = req.body;
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    // Check if user owns the property
    if (property.listedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify this property'
      });
    }

    // Reset all images to not primary
    property.images.forEach(image => {
      image.isPrimary = false;
    });

    // Set the selected image as primary
    if (property.images[photoIndex]) {
      property.images[photoIndex].isPrimary = true;
    }

    await property.save();
    await property.populate('listedBy', 'name email phone role');

    res.json({
      success: true,
      message: 'Primary photo set successfully',
      data: property
    });

  } catch (error) {
    console.error('Set primary photo error:', error);
    res.status(500).json({
      success: false,
      message: 'Error setting primary photo',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete property photo
// @route   DELETE /api/properties/:id/photos/:photoIndex
// @access  Private (Agent only)
exports.deletePhoto = async (req, res) => {
  try {
    const { id, photoIndex } = req.params;
    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    // Check if user owns the property
    if (property.listedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify this property'
      });
    }

    if (!property.images[photoIndex]) {
      return res.status(404).json({
        success: false,
        message: 'Photo not found'
      });
    }

    // Delete file from filesystem
    const photoPath = path.join(__dirname, '..', property.images[photoIndex].url);
    if (fs.existsSync(photoPath)) {
      fs.unlinkSync(photoPath);
    }

    // Remove from array
    property.images.splice(photoIndex, 1);
    await property.save();

    await property.populate('listedBy', 'name email phone role');

    res.json({
      success: true,
      message: 'Photo deleted successfully',
      data: property
    });

  } catch (error) {
    console.error('Delete photo error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting photo',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};