const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
  hospital: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hospital',
    required: true
  },
  department: {
    type: String,
    required: true
  },
  doctor: {
    name: {
      type: String,
      required: function() {
        return this.doctor && Object.keys(this.doctor).length > 0;
      }
    },
    specialization: {
      type: String,
      required: function() {
        return this.doctor && Object.keys(this.doctor).length > 0;
      }
    }
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  patientName: {
    type: String,
    required: true
  },
  patientAge: {
    type: Number,
    required: true
  },
  patientGender: {
    type: String,
    required: true,
    enum: ['Male', 'Female', 'Other']
  },
  patientPhone: {
    type: String,
    required: true
  },
  appointmentDate: {
    type: Date,
    required: true
  },
  appointmentTime: {
    type: String,
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  status: {
    type: String,
    default: 'Pending',
    enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rescheduled']
  },
  prescription: {
    type: String
  },
  notes: {
    type: String
  },
  followupDate: {
    type: Date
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

const Appointment = mongoose.model('Appointment', AppointmentSchema);

module.exports = Appointment; 