const mongoose = require('mongoose');

const EmergencyContactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Police', 'Fire', 'Medical', 'Women & Child', 'Disaster Management', 'Utility', 'Other']
  },
  phone: {
    type: String,
    required: true
  },
  alternatePhone: {
    type: String
  },
  address: {
    type: String,
    required: true
  },
  ward: {
    type: String
  },
  location: {
    lat: {
      type: Number
    },
    lng: {
      type: Number
    }
  },
  description: {
    type: String
  },
  operatingHours: {
    type: String,
    default: '24x7'
  },
  isActive: {
    type: Boolean,
    default: true
  }
});

const EmergencyContact = mongoose.model('EmergencyContact', EmergencyContactSchema);

module.exports = EmergencyContact; 