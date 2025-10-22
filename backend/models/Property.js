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
    zipCode: String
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
    url: String,
    caption: String,
    isPrimary: {
      type: Boolean,
      default: false
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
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

module.exports = mongoose.model('Property', PropertySchema);