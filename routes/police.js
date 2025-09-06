const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const FIR = require('../models/FIR');
const Station = require('../models/Station');
const fs = require('fs');

// Update the multer configuration to handle both file fields
const upload = multer({
  storage: multer.diskStorage({
    destination: function(req, file, cb) {
      const dir = path.join(__dirname, '../public/uploads/police');
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      cb(null, dir);
    },
    filename: function(req, file, cb) {
      cb(null, Date.now() + '-' + file.originalname);
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: function(req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|pdf|mp3|mp4/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Error: Only JPEG, PNG, PDF, MP3, or MP4 files are allowed!'));
    }
  }
});

// Use fields() instead of array() to handle multiple file fields
const handleUploads = (req, res, next) => {
  const uploadMiddleware = upload.fields([
    { name: 'evidence', maxCount: 5 },
    { name: 'idProof', maxCount: 1 }
  ]);

  uploadMiddleware(req, res, function(err) {
    if (err) {
      // Handle MulterError specifically
      if (err.code === 'LIMIT_FILE_SIZE') {
        req.flash('error_msg', 'File too large. Maximum size is 5MB.');
      } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        req.flash('error_msg', 'Invalid file field. Please check your file uploads.');
      } else {
        req.flash('error_msg', 'Error uploading files: ' + err.message);
      }
      return res.redirect('/police/file-fir');
    }
    next();
  });
};

// Middleware to ensure authentication
const ensureAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  req.flash('error_msg', 'Please log in to access this resource');
  res.redirect('/auth/login');
};

// Police FIR index page
router.get('/', (req, res) => {
  res.render('police/index', {
    title: 'Police Services',
    user: req.user || null
  });
});

// Police home page
router.get('/police-home', (req, res) => {
  res.render('police/police-home', {
    title: res.locals.t('pages.police.title'),
    user: req.user || null
  });
});

// FIR filing information page
router.get('/fir-info', (req, res) => {
  res.render('police/fir-info', {
    title: 'FIR Filing Information',
    user: req.user || null
  });
});

// File a new FIR form
router.get('/file-fir', ensureAuthenticated, (req, res) => {
  res.render('police/file-fir', {
    title: 'File a Police Complaint (FIR)',
    user: req.user
  });
});

// Submit new FIR
router.post('/file-fir', ensureAuthenticated, handleUploads, async (req, res) => {
  try {
    const {
      fullName,
      phoneNumber,
      email,
      address,
      gender,
      idType,
      idNumber,
      incidentType,
      incidentDate,
      incidentTime,
      incidentLocation,
      nearestPoliceStation,
      incidentDescription,
      suspectInfo,
      witnessInfo,
      additionalInfo,
      declaration
    } = req.body;
    
    // Check if declaration checkbox was checked
    if (!declaration) {
      req.flash('error_msg', 'You must agree to the declaration before submitting the FIR');
      return res.redirect('/police/file-fir');
    }
    
    // Process evidence files
    const evidence = [];
    let idProofPath = null;
    if (req.files) {
      // Handle evidence files (multiple)
      if (req.files.evidence) {
        req.files.evidence.forEach(file => {
          evidence.push(`/uploads/police/${file.filename}`);
        });
      }
      
      // Handle ID proof file (single)
      if (req.files.idProof && req.files.idProof.length > 0) {
        const idProofFile = req.files.idProof[0];
        idProofPath = `/uploads/police/${idProofFile.filename}`;
      }
    }

    // Create new FIR
    const newFIR = new FIR({
      complainant: req.user.id,
      fullName,
      phoneNumber,
      email: email || '',
      address,
      gender,
      idType,
      idNumber,
      idProofPath,
      incidentType,
      incidentDate,
      incidentTime: incidentTime || 'Unknown',
      incidentLocation,
      nearestPoliceStation: nearestPoliceStation || 'Unknown',
      incidentDescription,
      suspectInfo: suspectInfo || '',
      witnessInfo: witnessInfo || '',
      additionalInfo: additionalInfo || '',
      evidence,
      status: 'Submitted'
    });

    await newFIR.save();
    
    req.flash('success_msg', 'FIR complaint submitted successfully');
    res.redirect('/police/my-firs');
  } catch (error) {
    console.error('Error submitting FIR:', error);
    req.flash('error_msg', 'An error occurred while submitting your FIR: ' + error.message);
    res.redirect('/police/file-fir');
  }
});

// List user's FIRs
router.get('/my-firs', ensureAuthenticated, async (req, res) => {
  try {
    const firs = await FIR.find({ complainant: req.user.id }).sort({ createdAt: -1 });
    
    res.render('police/my-firs', {
      title: 'My FIR Complaints',
      firs,
      user: req.user
    });
  } catch (error) {
    console.error('Error fetching FIRs:', error);
    req.flash('error_msg', 'An error occurred while fetching your FIRs');
    res.redirect('/');
  }
});

// View FIR details
router.get('/view-fir/:id', ensureAuthenticated, async (req, res) => {
  try {
    const fir = await FIR.findById(req.params.id);
    
    if (!fir) {
      req.flash('error_msg', 'FIR not found');
      return res.redirect('/police/my-firs');
    }

    // Check if the user is the complainant
    if (fir.complainant.toString() !== req.user.id) {
      req.flash('error_msg', 'Not authorized');
      return res.redirect('/police/my-firs');
    }

    res.render('police/view-fir', {
      title: 'FIR Details',
      fir,
      user: req.user
    });
  } catch (error) {
    console.error('Error fetching FIR details:', error);
    req.flash('error_msg', 'An error occurred while fetching FIR details');
    res.redirect('/police/my-firs');
  }
});

// Add new route for /police/fir/:id to be compatible with dashboard links
router.get('/fir/:id', ensureAuthenticated, async (req, res) => {
  try {
    const fir = await FIR.findById(req.params.id);
    
    if (!fir) {
      req.flash('error_msg', 'FIR not found');
      return res.redirect('/tracking/dashboard');
    }

    // Check if the user is the complainant
    if (fir.complainant.toString() !== req.user.id) {
      req.flash('error_msg', 'Not authorized');
      return res.redirect('/tracking/dashboard');
    }

    res.render('police/view-fir', {
      title: 'FIR Details',
      fir,
      user: req.user
    });
  } catch (error) {
    console.error('Error fetching FIR details:', error);
    req.flash('error_msg', 'An error occurred while fetching FIR details');
    res.redirect('/tracking/dashboard');
  }
});

// Track FIR status
router.get('/track-fir', (req, res) => {
  res.render('police/track-fir', {
    title: 'Track FIR Status',
    user: req.user || null
  });
});

// FIR status search result
router.post('/track-fir', async (req, res) => {
  try {
    const { firNumber, phoneNumber } = req.body;
    
    if (!firNumber || !phoneNumber) {
      req.flash('error_msg', 'Please provide both FIR number and contact phone');
      return res.redirect('/police/track-fir');
    }
    
    // Find FIR by FIR number and phone number
    const fir = await FIR.findOne({
      firNumber,
      phoneNumber
    });
    
    if (!fir) {
      req.flash('error_msg', 'No FIR found with the provided details');
      return res.redirect('/police/track-fir');
    }
    
    res.render('police/fir-status', {
      title: 'FIR Status',
      fir,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error tracking FIR:', error);
    req.flash('error_msg', 'An error occurred while tracking the FIR');
    res.redirect('/police/track-fir');
  }
});

// Police stations listing
router.get('/stations', async (req, res) => {
  try {
    const stations = await Station.find().sort({ name: 1 });
    
    res.render('police/stations', {
      title: 'Police Stations',
      stations,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error fetching police stations:', error);
    req.flash('error_msg', 'An error occurred while fetching police stations');
    res.redirect('/police');
  }
});

// Add a route to get a specific police station by ID
router.get('/stations/:id', async (req, res) => {
  try {
    const station = await Station.findById(req.params.id);
    
    if (!station) {
      req.flash('error_msg', 'Police station not found');
      return res.redirect('/police/stations');
    }
    
    res.render('police/station-details', {
      title: station.name,
      station,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error fetching police station:', error);
    req.flash('error_msg', 'An error occurred while fetching the police station details');
    res.redirect('/police/stations');
  }
});

module.exports = router; 