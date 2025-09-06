const mongoose = require('mongoose');

const StationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  address: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  jurisdiction: {
    type: String,
    required: true,
    trim: true
  },
  officerInCharge: {
    type: String,
    trim: true
  },
  location: {
    lat: {
      type: Number
    },
    lng: {
      type: Number
    }
  },
  services: [{
    type: String
  }],
  operatingHours: {
    type: String,
    default: '24 hours, all days'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Station = mongoose.model('Station', StationSchema);

module.exports = Station; 