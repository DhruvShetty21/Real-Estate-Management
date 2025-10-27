const mongoose = require('mongoose');

const PropertySchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: [true, 'Title is required'] 
  },
  description: { 
    type: String, 
    required: [true, 'Description is required'] 
  },
  price: { 
    type: Number, 
    required: [true, 'Price is required'],
    min: 0
  },
  location: {
    address: String,
    city: { 
      type: String, 
      required: [true, 'City is required'] 
    },
    state: String,
    zipCode: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  type: { 
    type: String, 
    enum: ['house', 'apartment', 'condo', 'townhouse', 'villa'],
    default: 'apartment' 
  },
  bedrooms: { 
    type: Number, 
    required: true,
    min: 0
  },
  bathrooms: { 
    type: Number, 
    required: true,
    min: 0
  },
  squareFootage: Number,
  yearBuilt: Number,
  amenities: [String],
  images: [{
    url: {
      type: String,
      required: true
    },
    firebasePath: {
      type: String,
      required: true
    },
    caption: {
      type: String,
      default: ''
    },
    isPrimary: {
      type: Boolean,
      default: false
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    size: Number,
    fileName: String
  }],
  listedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true 
  },
  isActive: {
    type: Boolean,
    default: true
  },
  status: {
    type: String,
    enum: ['available', 'pending', 'sold', 'rented'],
    default: 'available'
  },
  featured: {
    type: Boolean,
    default: false
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  updatedAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Update the updatedAt field before saving
PropertySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for better performance
PropertySchema.index({ listedBy: 1 });
PropertySchema.index({ 'location.city': 1 });
PropertySchema.index({ price: 1 });
PropertySchema.index({ type: 1 });
PropertySchema.index({ isActive: 1 });

module.exports = mongoose.model('Property', PropertySchema);