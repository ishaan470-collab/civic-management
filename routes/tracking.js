const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middleware/auth');
const Complaint = require('../models/Complaint');
const FIR = require('../models/FIR');
const Appointment = require('../models/Appointment');
const Statistics = require('../models/Statistics');
const statisticsHelper = require('../lib/statisticsHelper');

/**
 * @route   GET /tracking
 * @desc    Renders the tracking index page
 * @access  Public
 */
router.get('/', (req, res) => {
  res.render('tracking/index', {
    title: 'Track Your Applications - Kanpur Civic Portal',
    user: req.user || null
  });
});

/**
 * @route   GET /tracking/dashboard
 * @desc    User dashboard showing all their complaints, FIRs, and appointments
 * @access  Private
 */
router.get('/dashboard', ensureAuthenticated, async (req, res) => {
  try {
    // Ensure user is properly authenticated and has an ID
    if (!req.user || !req.user.id) {
      req.flash('error', 'You need to be logged in to view your dashboard');
      return res.redirect('/auth/login');
    }
    
    // Fetch user's complaints
    const complaints = await Complaint.find({ user: req.user.id })
      .sort({ createdAt: -1 });
    
    // Fetch user's FIRs - Fixed the query to match FIR schema structure
    const firs = await FIR.find({ complainant: req.user.id })
      .sort({ createdAt: -1 });
    
    // Fetch user's appointments
    const appointments = await Appointment.find({ user: req.user.id })
      .sort({ appointmentDate: 1 });
    
    // Calculate statistics
    const stats = {
      totalComplaints: complaints.length,
      totalFirs: firs.length,
      totalAppointments: appointments.length,
      pendingItems: 
        complaints.filter(c => c.status === 'pending' || c.status === 'in-progress').length +
        firs.filter(f => f.status === 'registered' || f.status === 'under-investigation').length +
        appointments.filter(a => a.status === 'scheduled').length
    };
    
    res.render('tracking/dashboard', {
      title: 'My Dashboard - Kanpur Civic Portal',
      user: req.user,
      complaints,
      firs,
      appointments,
      stats
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'An error occurred while loading your dashboard');
    res.redirect('/tracking');
  }
});

/**
 * @route   GET /tracking/stats
 * @desc    Civic services statistics page
 * @access  Public
 */
router.get('/stats', async (req, res) => {
  try {
    // Get formatted statistics using the helper
    const formattedStats = await statisticsHelper.getFormattedStatistics();
    
    res.render('tracking/stats', {
      title: 'Service Statistics - Kanpur Civic Portal',
      user: req.user || null,
      statistics: formattedStats
    });
  } catch (err) {
    console.error('Error in statistics route:', err);
    req.flash('error', 'An error occurred while loading statistics');
    res.redirect('/tracking');
  }
});

// Post routes for tracking specific items by ID and phone
router.post('/complaint', async (req, res) => {
  try {
    const { complaintId, phone } = req.body;
    
    if (!complaintId || !phone) {
      req.flash('error', 'Please provide both complaint ID and contact phone');
      return res.redirect('/tracking');
    }
    
    // Attempt to find the complaint - handle both full ObjectId and shortened tracking ID
    let complaint;
    const mongoose = require('mongoose');
    
    if (mongoose.Types.ObjectId.isValid(complaintId)) {
      // If it's a valid ObjectId, look it up directly
      console.log(`Looking up complaint by full ObjectId: ${complaintId}`);
      complaint = await Complaint.findById(complaintId);
    } else if (complaintId.length === 8) {
      // If it's an 8-character tracking ID (shortened ID), search with regex
      console.log(`Looking up complaint by shortened tracking ID: ${complaintId}`);
      // Find complaint by matching the last 8 characters of the _id
      const allComplaints = await Complaint.find({});
      complaint = allComplaints.find(c => 
        c._id.toString().substr(-8).toUpperCase() === complaintId.toUpperCase()
      );
    } else {
      console.error(`Invalid complaint ID format: ${complaintId}`);
      req.flash('error', 'Invalid complaint ID format. Please enter a valid tracking ID.');
      return res.redirect('/tracking');
    }
    
    if (!complaint) {
      req.flash('error', 'No complaint found with the provided ID');
      return res.redirect('/tracking');
    }
    
    // Verify phone number for security - Handle cases where contactPhone might be undefined
    if (!complaint.contactPhone || complaint.contactPhone !== phone) {
      req.flash('error', 'Phone number does not match our records');
      return res.redirect('/tracking');
    }
    
    res.render('tracking/complaint-status', {
      title: 'Complaint Status - Kanpur Civic Portal',
      user: req.user || null,
      complaint
    });
  } catch (err) {
    console.error('Error tracking complaint:', err);
    req.flash('error', 'An error occurred while tracking the complaint');
    res.redirect('/tracking');
  }
});

router.post('/fir', async (req, res) => {
  try {
    const { firNumber, phone } = req.body;
    
    if (!firNumber || !phone) {
      req.flash('error', 'Please provide both FIR number and contact phone');
      return res.redirect('/tracking');
    }
    
    if (!firNumber.trim()) {
      req.flash('error', 'Invalid FIR number format');
      return res.redirect('/tracking');
    }
    
    // Attempt to find the FIR - try multiple methods
    let fir;
    
    // First try direct lookup by FIR number
    fir = await FIR.findOne({ firNumber });
    
    // If not found and it looks like a shortened tracking ID (8 characters), try matching by ObjectId
    if (!fir && firNumber.length === 8) {
      console.log(`Looking up FIR by shortened tracking ID: ${firNumber}`);
      // Find FIR by matching the last 8 characters of the _id
      const allFirs = await FIR.find({});
      fir = allFirs.find(f => 
        f._id.toString().substr(-8).toUpperCase() === firNumber.toUpperCase()
      );
    }
    
    if (!fir) {
      req.flash('error', 'No FIR found with the provided number');
      return res.redirect('/tracking');
    }
    
    // Verify phone number for security - Handle cases where victimPhone might be undefined
    if (!fir.victimPhone || fir.victimPhone !== phone) {
      req.flash('error', 'Phone number does not match our records');
      return res.redirect('/tracking');
    }
    
    res.render('tracking/fir-status', {
      title: 'FIR Status - Kanpur Civic Portal',
      user: req.user || null,
      fir
    });
  } catch (err) {
    console.error('Error tracking FIR:', err);
    req.flash('error', 'An error occurred while tracking the FIR');
    res.redirect('/tracking');
  }
});

router.post('/appointment', async (req, res) => {
  try {
    const { appointmentId, phone } = req.body;
    
    if (!appointmentId || !phone) {
      req.flash('error', 'Please provide both appointment ID and contact phone');
      return res.redirect('/tracking');
    }
    
    // Attempt to find the appointment - handle both full ObjectId and shortened tracking ID
    let appointment;
    const mongoose = require('mongoose');
    
    if (mongoose.Types.ObjectId.isValid(appointmentId)) {
      // If it's a valid ObjectId, look it up directly
      console.log(`Looking up appointment by full ObjectId: ${appointmentId}`);
      appointment = await Appointment.findById(appointmentId);
    } else if (appointmentId.length === 8) {
      // If it's an 8-character tracking ID (shortened ID), search with regex
      console.log(`Looking up appointment by shortened tracking ID: ${appointmentId}`);
      // Find appointment by matching the last 8 characters of the _id
      const allAppointments = await Appointment.find({});
      appointment = allAppointments.find(a => 
        a._id.toString().substr(-8).toUpperCase() === appointmentId.toUpperCase()
      );
    } else {
      console.error(`Invalid appointment ID format: ${appointmentId}`);
      req.flash('error', 'Invalid appointment ID format. Please enter a valid tracking ID.');
      return res.redirect('/tracking');
    }
    
    if (!appointment) {
      req.flash('error', 'No appointment found with the provided ID');
      return res.redirect('/tracking');
    }
    
    // Verify phone number for security - Handle cases where patientPhone might be undefined
    if (!appointment.patientPhone || appointment.patientPhone !== phone) {
      req.flash('error', 'Phone number does not match our records');
      return res.redirect('/tracking');
    }
    
    // Convert to plain object for easier manipulation
    const appointmentObj = appointment.toObject();
    
    // Enhance with hospital data
    try {
      if (appointment.hospital) {
        console.log(`[Debug] Trying to find hospital with ID: ${appointment.hospital}`);
        const Hospital = require('../models/Hospital');
        const hospital = await Hospital.findById(appointment.hospital);
        
        if (hospital) {
          console.log(`[Debug] Found hospital: ${hospital.name}`);
          appointmentObj.hospitalName = hospital.name;
          appointmentObj.hospitalAddress = hospital.address;
          appointmentObj.hospitalPhone = hospital.phone;
        } else {
          console.log(`[Debug] No hospital found with ID: ${appointment.hospital}`);
          appointmentObj.hospitalName = 'Hospital information unavailable';
          appointmentObj.hospitalAddress = 'Address not available';
          appointmentObj.hospitalPhone = 'Phone not available';
        }
      } else {
        console.log(`[Debug] No hospital ID in appointment`);
        appointmentObj.hospitalName = 'Hospital information unavailable';
        appointmentObj.hospitalAddress = 'Address not available';
        appointmentObj.hospitalPhone = 'Phone not available';
      }
      
      // Format doctor information for display
      if (typeof appointmentObj.doctor === 'string') {
        appointmentObj.doctorDisplay = appointmentObj.doctor;
      } else if (appointmentObj.doctor && appointmentObj.doctor.name) {
        appointmentObj.doctorDisplay = `${appointmentObj.doctor.name} (${appointmentObj.doctor.specialization || 'Specialist'})`;
      } else {
        appointmentObj.doctorDisplay = 'General Consultation';
      }
      
    } catch (hospitalErr) {
      console.error('Error fetching hospital for appointment:', hospitalErr);
      appointmentObj.hospitalName = 'Hospital information unavailable';
      appointmentObj.hospitalAddress = 'Address not available';
      appointmentObj.hospitalPhone = 'Phone not available';
    }
    
    res.render('tracking/appointment-status', {
      title: 'Appointment Status - Kanpur Civic Portal',
      user: req.user || null,
      appointment: appointmentObj
    });
  } catch (err) {
    console.error('Error tracking appointment:', err);
    req.flash('error', 'An error occurred while tracking the appointment');
    res.redirect('/tracking');
  }
});

// Export the router
module.exports = router; 