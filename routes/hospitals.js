const express = require('express');
const router = express.Router();
const Hospital = require('../models/Hospital');
const Appointment = require('../models/Appointment');
const mongoose = require('mongoose');

// Middleware to ensure authentication
const ensureAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  req.flash('error_msg', 'Please log in to access this resource');
  res.redirect('/auth/login');
};

// List all hospitals
router.get('/', async (req, res) => {
  try {
    const hospitals = await Hospital.find().sort({ name: 1 });
    res.render('hospitals/index', {
      title: res.locals.t('pages.hospitals.title'),
      hospitals,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error fetching hospitals:', error);
    req.flash('error_msg', 'An error occurred while fetching hospitals');
    res.redirect('/');
  }
});

// View hospital details
router.get('/view/:id', async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id);
    
    if (!hospital) {
      req.flash('error_msg', 'Hospital not found');
      return res.redirect('/hospitals');
    }

    res.render('hospitals/view', {
      title: hospital.name,
      hospital,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error fetching hospital details:', error);
    req.flash('error_msg', 'An error occurred while fetching hospital details');
    res.redirect('/hospitals');
  }
});

// Book appointment form - general route
router.get('/book-appointment', ensureAuthenticated, async (req, res) => {
  try {
    // Fetch hospitals for selection
    const hospitals = await Hospital.find().sort({ name: 1 });
    
    res.render('hospitals/book-appointment', {
      title: 'Book Hospital Appointment',
      hospitals,
      user: req.user
    });
  } catch (error) {
    console.error('Error accessing appointment form:', error);
    req.flash('error_msg', 'An error occurred while accessing the appointment form');
    res.redirect('/hospitals');
  }
});

// Book appointment form - with specific hospital
router.get('/appointment/:id', ensureAuthenticated, async (req, res) => {
  try {
    // Find the selected hospital
    const selectedHospital = await Hospital.findById(req.params.id);
    
    if (!selectedHospital) {
      req.flash('error_msg', 'Hospital not found');
      return res.redirect('/hospitals');
    }
    
    // Get all hospitals for the dropdown
    const hospitals = await Hospital.find().sort({ name: 1 });

    res.render('hospitals/book-appointment', {
      title: 'Book Hospital Appointment',
      selectedHospital,
      hospitals,
      user: req.user
    });
  } catch (error) {
    console.error('Error fetching hospital for appointment:', error);
    req.flash('error_msg', 'An error occurred while accessing the appointment form');
    res.redirect('/hospitals');
  }
});

// NEW Submit appointment booking - general route 
router.post('/book-appointment-new', ensureAuthenticated, async (req, res) => {
  try {
    const { 
      hospitalId, department, doctor, appointmentType,
      appointmentDate, appointmentTime, 
      patientName, patientAge, patientGender, patientPhone,
      reason
    } = req.body;

    console.log(`[Debug] Booking appointment with hospital ID: ${hospitalId}`);

    // Validate inputs
    if (!hospitalId || !department || !appointmentDate || !appointmentTime || 
        !patientName || !patientAge || !patientGender || !patientPhone) {
      req.flash('error_msg', 'Please fill in all required fields');
      return res.redirect('/hospitals/book-appointment');
    }

    // Find hospital
    const hospital = await Hospital.findById(hospitalId);
    if (!hospital) {
      console.log(`[Debug] Hospital not found for ID: ${hospitalId}`);
      req.flash('error_msg', 'Hospital not found');
      return res.redirect('/hospitals');
    }

    console.log(`[Debug] Found hospital for appointment: ${hospital.name} with ID: ${hospital._id}`);

    // Prepare doctor data if present
    let doctorData;
    if (doctor && doctor !== 'Any Available Doctor' && doctor !== '') {
      doctorData = {
        name: doctor,
        specialization: department
      };
    } else {
      // Always include an empty doctor object with required fields
      doctorData = {
        name: 'To Be Assigned',
        specialization: department
      };
    }

    // Create new appointment with proper hospital reference
    const newAppointment = new Appointment({
      hospital: hospital._id,
      department,
      doctor: doctorData,
      appointmentType: appointmentType || 'Regular',
      user: req.user.id,
      patientName,
      patientAge,
      patientGender,
      patientPhone,
      appointmentDate,
      appointmentTime,
      reason: reason || 'Not specified'
    });

    // Save appointment
    const savedAppointment = await newAppointment.save();
    console.log(`[Debug] Saved appointment with ID: ${savedAppointment._id}, hospital reference: ${savedAppointment.hospital}`);
    
    req.flash('success_msg', 'Appointment booked successfully');
    res.redirect(`/hospitals/appointment/view/${savedAppointment._id}`);
  } catch (error) {
    console.error('Error booking appointment:', error);
    req.flash('error_msg', 'An error occurred while booking your appointment: ' + error.message);
    res.redirect('/hospitals/book-appointment');
  }
});

// Submit appointment booking
router.post('/appointment/:id', ensureAuthenticated, async (req, res) => {
  try {
    const { 
      department, doctorName, doctorSpecialization, 
      patientName, patientAge, patientGender, patientPhone,
      appointmentDate, appointmentTime, reason
    } = req.body;

    // Validate inputs
    if (!department || !doctorName || !doctorSpecialization || !patientName || 
        !patientAge || !patientGender || !patientPhone || !appointmentDate || 
        !appointmentTime || !reason) {
      req.flash('error_msg', 'Please fill in all fields');
      return res.redirect(`/hospitals/appointment/${req.params.id}`);
    }

    // Find hospital
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) {
      req.flash('error_msg', 'Hospital not found');
      return res.redirect('/hospitals');
    }

    // Create new appointment
    const newAppointment = new Appointment({
      hospital: hospital._id,
      department,
      doctor: {
        name: doctorName,
        specialization: doctorSpecialization
      },
      user: req.user.id,
      patientName,
      patientAge,
      patientGender,
      patientPhone,
      appointmentDate,
      appointmentTime,
      reason
    });

    await newAppointment.save();
    
    req.flash('success_msg', 'Appointment booked successfully');
    res.redirect(`/hospitals/appointment/view/${newAppointment._id}`);
  } catch (error) {
    console.error('Error booking appointment:', error);
    req.flash('error_msg', 'An error occurred while booking your appointment');
    res.redirect(`/hospitals/appointment/${req.params.id}`);
  }
});

// List user's appointments
router.get('/my-appointments', ensureAuthenticated, async (req, res) => {
  try {
    let appointments = await Appointment.find({ user: req.user.id })
      .sort({ appointmentDate: 1 });
    
    console.log(`[Debug] Found ${appointments.length} appointments for user`);
    
    // Enhance appointments with hospital data where possible
    const enhancedAppointments = [];
    for (const appointment of appointments) {
      const appointmentObj = appointment.toObject();
      try {
        if (appointment.hospital) {
          const hospital = await Hospital.findById(appointment.hospital);
          if (hospital) {
            appointmentObj.hospital = hospital;
          } else {
            // Create a placeholder hospital object
            appointmentObj.hospital = {
              name: 'Hospital information unavailable',
              address: 'Address not available',
              phone: 'Phone not available'
            };
          }
        } else {
          // Create a placeholder hospital object
          appointmentObj.hospital = {
            name: 'Hospital information unavailable',
            address: 'Address not available',
            phone: 'Phone not available'
          };
        }
      } catch (err) {
        console.error('Error fetching hospital for appointment listing:', err);
        // Create a placeholder hospital object
        appointmentObj.hospital = {
          name: 'Hospital information unavailable',
          address: 'Address not available',
          phone: 'Phone not available'
        };
      }
      enhancedAppointments.push(appointmentObj);
    }
    
    res.render('hospitals/my-appointments', {
      title: 'My Appointments',
      appointments: enhancedAppointments,
      user: req.user
    });
  } catch (error) {
    console.error('Error fetching appointments:', error);
    req.flash('error_msg', 'An error occurred while fetching your appointments');
    res.redirect('/');
  }
});

// View appointment details
router.get('/appointment/view/:id', ensureAuthenticated, async (req, res) => {
  try {
    // First try to find the appointment
    let appointment = await Appointment.findById(req.params.id);
    console.log(`[Debug] Found appointment with ID: ${req.params.id}`);
    
    if (!appointment) {
      req.flash('error_msg', 'Appointment not found');
      return res.redirect('/hospitals/my-appointments');
    }

    // Check if the user is the owner of the appointment
    if (appointment.user.toString() !== req.user.id) {
      req.flash('error_msg', 'Not authorized');
      return res.redirect('/hospitals/my-appointments');
    }

    // Convert to plain object for easier manipulation
    appointment = appointment.toObject();
    
    // Now try to get the hospital information separately
    try {
      if (appointment.hospital) {
        console.log(`[Debug] Trying to find hospital with ID: ${appointment.hospital}`);
        const hospital = await Hospital.findById(appointment.hospital);
        
        if (hospital) {
          console.log(`[Debug] Found hospital: ${hospital.name}`);
          appointment.hospital = hospital;
        } else {
          console.log(`[Debug] No hospital found with ID: ${appointment.hospital}`);
          // Create a placeholder hospital object
          appointment.hospital = {
            name: 'Hospital information unavailable',
            address: 'Address not available',
            phone: 'Phone not available'
          };
        }
      } else {
        console.log(`[Debug] No hospital ID in appointment`);
        // Create a placeholder hospital object
        appointment.hospital = {
          name: 'Hospital information unavailable',
          address: 'Address not available',
          phone: 'Phone not available'
        };
      }
    } catch (hospitalErr) {
      console.error('Error fetching hospital for appointment:', hospitalErr);
      // Create a placeholder hospital object
      appointment.hospital = {
        name: 'Hospital information unavailable',
        address: 'Address not available',
        phone: 'Phone not available'
      };
    }

    console.log(`[Debug] Rendering appointment with hospital data:`, 
      appointment.hospital ? appointment.hospital.name : 'No hospital data');
    
    res.render('hospitals/view-appointment', {
      title: 'Appointment Details',
      appointment,
      user: req.user
    });
  } catch (error) {
    console.error('Error fetching appointment details:', error);
    req.flash('error_msg', 'An error occurred while fetching appointment details');
    res.redirect('/hospitals/my-appointments');
  }
});

// Cancel appointment
router.post('/appointment/cancel/:id', ensureAuthenticated, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    
    if (!appointment) {
      req.flash('error_msg', 'Appointment not found');
      return res.redirect('/hospitals/my-appointments');
    }

    // Check if the user is the owner of the appointment
    if (appointment.user.toString() !== req.user.id) {
      req.flash('error_msg', 'Not authorized');
      return res.redirect('/hospitals/my-appointments');
    }
    
    // Check if the appointment is already cancelled or completed
    if (appointment.status === 'Cancelled') {
      req.flash('error_msg', 'This appointment is already cancelled');
      return res.redirect('/hospitals/my-appointments');
    }
    
    if (appointment.status === 'Completed') {
      req.flash('error_msg', 'Cannot cancel a completed appointment');
      return res.redirect('/hospitals/my-appointments');
    }

    // Update status to cancelled
    appointment.status = 'Cancelled';
    await appointment.save();
    
    req.flash('success_msg', 'Appointment cancelled successfully');
    res.redirect('/hospitals/my-appointments');
  } catch (error) {
    console.error('Error cancelling appointment:', error);
    req.flash('error_msg', 'An error occurred while cancelling your appointment');
    res.redirect('/hospitals/my-appointments');
  }
});

// Search hospitals
router.get('/search', async (req, res) => {
  try {
    const { query, ward, type, department } = req.query;
    
    // Build search criteria
    const searchCriteria = {};
    
    if (query) {
      searchCriteria.$or = [
        { name: { $regex: query, $options: 'i' } },
        { address: { $regex: query, $options: 'i' } }
      ];
    }
    
    if (ward) {
      searchCriteria.ward = ward;
    }
    
    if (type) {
      searchCriteria.type = type;
    }
    
    if (department) {
      searchCriteria['departments.name'] = department;
    }
    
    const hospitals = await Hospital.find(searchCriteria).sort({ name: 1 });
    
    res.render('hospitals/search', {
      title: 'Hospital Search Results',
      hospitals,
      searchParams: req.query,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error searching hospitals:', error);
    req.flash('error_msg', 'An error occurred while searching hospitals');
    res.redirect('/hospitals');
  }
});

// Diagnostic route - for troubleshooting only
router.get('/appointment-diagnostic/:id', ensureAuthenticated, async (req, res) => {
  try {
    const appointmentId = req.params.id;
    const rawAppointment = await Appointment.findById(appointmentId);
    
    let diagnosticData = {
      appointmentId,
      rawAppointment: rawAppointment ? rawAppointment.toObject() : null,
      hospitalId: rawAppointment ? rawAppointment.hospital : null,
      hospitalReference: null,
      hospitalFound: false,
      error: null
    };
    
    if (rawAppointment && rawAppointment.hospital) {
      try {
        const hospital = await Hospital.findById(rawAppointment.hospital);
        diagnosticData.hospitalReference = {
          id: rawAppointment.hospital.toString(),
          type: typeof rawAppointment.hospital,
          isObjectId: rawAppointment.hospital instanceof mongoose.Types.ObjectId
        };
        diagnosticData.hospitalFound = !!hospital;
        if (hospital) {
          diagnosticData.hospital = hospital.toObject();
        }
      } catch (err) {
        diagnosticData.error = {
          message: err.message,
          stack: err.stack
        };
      }
    }
    
    res.json(diagnosticData);
  } catch (error) {
    res.status(500).json({
      error: error.message,
      stack: error.stack
    });
  }
});

module.exports = router; 