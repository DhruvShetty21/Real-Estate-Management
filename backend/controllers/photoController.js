const Property = require('../models/Property');
const multer = require('multer');
const { adminStorage } = require('../config/firebaseConfig');

// Configure multer for memory storage (no local files)
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// @desc    Upload property photos to Firebase
// @route   POST /api/properties/:id/photos
// @access  Private (Agent only)
exports.uploadPhotos = [
  upload.array('photos', 10), // Max 10 photos
  async (req, res) => {
    try {
      console.log('Firebase upload started...');
      
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No files uploaded'
        });
      }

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
          message: 'Not authorized to upload photos for this property'
        });
      }

      const uploadedImages = [];
      
      // Upload each file to Firebase
      for (const file of req.files) {
        try {
          const fileName = `properties/${property._id}/${Date.now()}-${file.originalname}`;
          const bucket = adminStorage.bucket();
          const fileUpload = bucket.file(fileName);

          // Create a write stream to Firebase
          const blobStream = fileUpload.createWriteStream({
            metadata: {
              contentType: file.mimetype,
            },
          });

          // Handle stream events
          await new Promise((resolve, reject) => {
            blobStream.on('error', (error) => {
              console.error('Firebase upload error:', error);
              reject(error);
            });

            blobStream.on('finish', async () => {
              try {
                // Make the file publicly accessible
                await fileUpload.makePublic();
                
                // Get public URL
                const publicUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
                
                uploadedImages.push({
                  url: publicUrl,
                  firebasePath: fileName,
                  caption: req.body.captions ? req.body.captions[req.files.indexOf(file)] : '',
                  isPrimary: property.images.length === 0 && uploadedImages.length === 0,
                  uploadedAt: new Date(),
                  size: file.size,
                  fileName: file.originalname
                });
                
                resolve();
              } catch (error) {
                reject(error);
              }
            });

            blobStream.end(file.buffer);
          });
        } catch (error) {
          console.error('Error uploading single file:', error);
          throw new Error(`Failed to upload ${file.originalname}: ${error.message}`);
        }
      }

      // Add new images to property
      property.images.push(...uploadedImages);
      await property.save();

      // Populate the updated property
      const updatedProperty = await Property.findById(property._id)
        .populate('listedBy', 'name email phone role');

      console.log('Successfully uploaded', uploadedImages.length, 'images to Firebase');

      res.status(200).json({
        success: true,
        message: 'Photos uploaded to Firebase successfully',
        data: updatedProperty,
        uploadedCount: uploadedImages.length
      });

    } catch (error) {
      console.error('Firebase upload photos error:', error);
      res.status(500).json({
        success: false,
        message: 'Error uploading photos to Firebase',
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

    if (!property.images[photoIndex]) {
      return res.status(404).json({
        success: false,
        message: 'Photo not found'
      });
    }

    // Reset all images to not primary
    property.images.forEach(image => {
      image.isPrimary = false;
    });

    // Set the selected image as primary
    property.images[photoIndex].isPrimary = true;

    await property.save();

    const updatedProperty = await Property.findById(property._id)
      .populate('listedBy', 'name email phone role');

    res.json({
      success: true,
      message: 'Primary photo set successfully',
      data: updatedProperty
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

// @desc    Delete property photo from Firebase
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

    const imageToDelete = property.images[photoIndex];
    const wasPrimary = imageToDelete.isPrimary;

    // Delete from Firebase Storage
    try {
      const bucket = adminStorage.bucket();
      const file = bucket.file(imageToDelete.firebasePath);
      const [exists] = await file.exists();
      
      if (exists) {
        await file.delete();
        console.log('Deleted from Firebase:', imageToDelete.firebasePath);
      }
    } catch (firebaseError) {
      console.error('Error deleting from Firebase:', firebaseError);
      // Continue with database deletion even if Firebase deletion fails
    }

    // Remove from array
    property.images.splice(photoIndex, 1);

    // If we deleted the primary image and there are other images, set a new primary
    if (wasPrimary && property.images.length > 0) {
      property.images[0].isPrimary = true;
    }

    await property.save();

    const updatedProperty = await Property.findById(property._id)
      .populate('listedBy', 'name email phone role');

    res.json({
      success: true,
      message: 'Photo deleted successfully',
      data: updatedProperty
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

// @desc    Debug endpoint to check property images
// @route   GET /api/properties/:id/images/debug
// @access  Private
exports.debugPropertyImages = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ 
        success: false, 
        message: 'Property not found' 
      });
    }
    
    // Check Firebase storage accessibility
    let firebaseAccessible = false;
    try {
      const bucket = adminStorage.bucket();
      const [files] = await bucket.getFiles({
        prefix: `properties/${property._id}/`,
        maxResults: 1
      });
      firebaseAccessible = true;
    } catch (firebaseError) {
      console.error('Firebase access error:', firebaseError);
      firebaseAccessible = false;
    }
    
    res.json({
      success: true,
      propertyId: property._id,
      imagesCount: property.images.length,
      firebaseAccessible: firebaseAccessible,
      images: property.images.map(img => ({
        url: img.url,
        firebasePath: img.firebasePath,
        isPrimary: img.isPrimary,
        caption: img.caption,
        fileName: img.fileName,
        size: img.size
      }))
    });
  } catch (error) {
    console.error('Debug images error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};