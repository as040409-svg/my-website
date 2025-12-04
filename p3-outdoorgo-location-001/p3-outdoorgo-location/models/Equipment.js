const mongoose = require('mongoose');

const equipmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { 
    type: String, 
    required: true,
    enum: ['tentes', 'sacs', 'sacs-dos', 'cuisine', 'velos', 'ski', 'autres']
  },
  price: { type: Number, required: true },
  image: { type: String, required: true },
  description: { type: String, required: true },
  features: [String],
  rating: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  availability: { 
    type: String, 
    enum: ['high', 'medium', 'low'], 
    default: 'high' 
  },
  badge: { 
    type: String, 
    enum: ['popular', 'new', null], 
    default: null 
  },
  stock: { type: Number, default: 1 }
}, {
  timestamps: true
});

module.exports = mongoose.model('Equipment', equipmentSchema);