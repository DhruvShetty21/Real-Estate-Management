const mongoose = require('mongoose');

const PropertySchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  price: Number,
  city: String,
  type: { type: String, enum: ['house','flat','plot','commercial'], default: 'flat' },
  bedrooms: Number,
  bathrooms: Number,
  images: [String],
  agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Property', PropertySchema);
