const mongoose = require('mongoose');

const HospitalSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  address: {
    type: String,
    required: true
  },
  ward: {
    type: String,
    required: true
  },
  location: {
    lat: {
      type: Number,
      required: true
    },
    lng: {
      type: Number,
      required: true
    }
  },
  phone: {
    type: String,
    required: true
  },
  email: {
    type: String
  },
  website: {
    type: String
  },
  type: {
    type: String,
    enum: ['Government', 'Private', 'Charitable'],
    default: 'Government'
  },
  departments: [{
    name: {
      type: String,
      required: true
    },
    doctors: [{
      name: {
        type: String,
        required: true
      },
      specialization: {
        type: String,
        required: true
      },
      availability: [{
        day: {
          type: String,
          required: true
        },
        startTime: {
          type: String,
          required: true
        },
        endTime: {
          type: String,
          required: true
        }
      }]
    }]
  }],
  facilities: [{
    type: String
  }],
  emergencyServices: {
    type: Boolean,
    default: false
  },
  ambulanceServices: {
    type: Boolean,
    default: false
  },
  bedCapacity: {
    type: Number
  },
  currentOccupancy: {
    type: Number,
    default: 0
  },
  image: {
    type: String
  },
  ratings: {
    overall: {
      type: Number,
      default: 0
    },
    count: {
      type: Number,
      default: 0
    }
  }
});

const Hospital = mongoose.model('Hospital', HospitalSchema);

module.exports = Hospital; 