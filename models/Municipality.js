const mongoose = require('mongoose');

const MunicipalitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  ward: {
    type: String,
    required: true,
    unique: true
  },
  corporator: {
    name: {
      type: String,
      required: true
    },
    phone: {
      type: String
    },
    email: {
      type: String
    },
    image: {
      type: String
    }
  },
  office: {
    address: {
      type: String,
      required: true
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
    operatingHours: {
      type: String,
      default: 'Mon-Sat: 10:00 AM - 5:00 PM'
    }
  },
  services: [{
    name: {
      type: String,
      required: true
    },
    description: {
      type: String
    },
    timings: {
      type: String
    },
    contactPerson: {
      type: String
    },
    contactPhone: {
      type: String
    }
  }],
  announcements: [{
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    date: {
      type: Date,
      default: Date.now
    },
    expiryDate: {
      type: Date
    },
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  projects: [{
    name: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    startDate: {
      type: Date
    },
    expectedCompletionDate: {
      type: Date
    },
    status: {
      type: String,
      enum: ['Planning', 'In Progress', 'Completed', 'Delayed', 'Cancelled'],
      default: 'Planning'
    },
    budget: {
      type: Number
    },
    contractor: {
      type: String
    },
    images: [{
      type: String
    }]
  }],
  statistics: {
    population: {
      type: Number
    },
    area: {
      type: Number
    },
    literacyRate: {
      type: Number
    },
    numberOfHouseholds: {
      type: Number
    }
  },
  boundaries: {
    type: {
      type: String,
      default: 'Polygon'
    },
    coordinates: {
      type: Array
    }
  }
});

const Municipality = mongoose.model('Municipality', MunicipalitySchema);

module.exports = Municipality; 