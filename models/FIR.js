const mongoose = require('mongoose');

const FIRSchema = new mongoose.Schema({
  complainant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fullName: {
    type: String,
    required: true
  },
  phoneNumber: {
    type: String,
    required: true
  },
  email: {
    type: String
  },
  address: {
    type: String,
    required: true
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    required: true
  },
  idType: {
    type: String,
    required: true,
    enum: ['aadhar', 'voter', 'passport', 'driving', 'pan']
  },
  idNumber: {
    type: String,
    required: true
  },
  idProofPath: {
    type: String
  },
  incidentType: {
    type: String,
    required: true,
    enum: ['theft', 'assault', 'burglary', 'robbery', 'fraud', 'harassement', 'cybercrime', 'accident', 'domestic', 'missing', 'other']
  },
  incidentDate: {
    type: Date,
    required: true
  },
  incidentTime: {
    type: String
  },
  incidentLocation: {
    type: String,
    required: true
  },
  nearestPoliceStation: {
    type: String
  },
  incidentDescription: {
    type: String,
    required: true
  },
  suspectInfo: {
    type: String
  },
  witnessInfo: {
    type: String
  },
  additionalInfo: {
    type: String
  },
  evidence: [{
    type: String
  }],
  status: {
    type: String,
    default: 'Submitted',
    enum: ['Submitted', 'Under Investigation', 'Closed', 'Rejected', 'pending']
  },
  firNumber: {
    type: String
  },
  remarks: {
    type: String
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

// Generate FIR number before saving
FIRSchema.pre('save', function(next) {
  try {
    // Only generate FIR number if it doesn't exist
    if (!this.firNumber) {
      const date = new Date();
      const year = date.getFullYear().toString().substr(-2);
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      
      // Use a timestamp-based approach instead of counting
      const timestamp = Date.now().toString().slice(-5);
      const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
      
      // Format: KNP{YY}{MM}{Timestamp-last-5-digits}{Random-2-digits}
      this.firNumber = `KNP${year}${month}${timestamp}${random}`;
    }
    
    next();
  } catch (error) {
    console.error('Error generating FIR number:', error);
    next(); // Continue without error
  }
});

const FIR = mongoose.model('FIR', FIRSchema);

module.exports = FIR; 