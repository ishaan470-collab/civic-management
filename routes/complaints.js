const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Complaint = require('../models/Complaint');
const fs = require('fs');

// Set up multer for file uploads
const upload = multer({
  storage: multer.diskStorage({
    destination: function(req, file, cb) {
      const dir = path.join(__dirname, '../public/uploads/complaints');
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
    // Check file type
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Error: Only images are allowed!'));
    }
  }
});

// Middleware to ensure authentication
const ensureAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  req.flash('error_msg', 'Please log in to access this resource');
  res.redirect('/auth/login');
};

// List all complaints
router.get('/', (req, res) => {
  res.render('complaints/index', {
    title: res.locals.t('pages.complaints.title'),
    user: req.user || null
  });
});

// List user complaints
router.get('/my-complaints', ensureAuthenticated, async (req, res) => {
  try {
    const complaints = await Complaint.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.render('complaints/my-complaints', {
      title: 'My Complaints',
      complaints,
      user: req.user
    });
  } catch (error) {
    console.error('Error fetching complaints:', error);
    req.flash('error_msg', 'An error occurred while fetching complaints');
    res.redirect('/');
  }
});

// New complaint form
router.get('/new', ensureAuthenticated, (req, res) => {
  res.render('complaints/new', {
    title: 'File a New Complaint',
    user: req.user
  });
});

// Submit new complaint
router.post('/new', ensureAuthenticated, upload.array('images', 5), async (req, res) => {
  try {
    const { title, description, category, address, ward, lat, lng } = req.body;
    
    // Process uploaded images
    const images = [];
    if (req.files) {
      req.files.forEach(file => {
        images.push(`/uploads/complaints/${file.filename}`);
      });
    }

    // Create new complaint
    const newComplaint = new Complaint({
      title,
      description,
      category,
      location: {
        address,
        ward,
        coordinates: {
          lat: lat || null,
          lng: lng || null
        }
      },
      images,
      user: req.user.id
    });

    await newComplaint.save();
    
    req.flash('success_msg', 'Complaint submitted successfully');
    res.redirect('/complaints/my-complaints');
  } catch (error) {
    console.error('Error submitting complaint:', error);
    req.flash('error_msg', 'An error occurred while submitting your complaint');
    res.redirect('/complaints/new');
  }
});

// View complaint details
router.get('/view/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id).populate('user', 'name');
    
    if (!complaint) {
      req.flash('error_msg', 'Complaint not found');
      return res.redirect('/complaints');
    }

    // Check if the user is the owner of the complaint or is authenticated
    let isOwner = false;
    if (req.user && req.user.id === complaint.user._id.toString()) {
      isOwner = true;
    }

    res.render('complaints/view', {
      title: 'Complaint Details',
      complaint,
      isOwner,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error fetching complaint details:', error);
    req.flash('error_msg', 'An error occurred while fetching complaint details');
    res.redirect('/complaints');
  }
});

// Direct ID route - redirect to the view route
router.get('/:id', async (req, res) => {
  // Redirect to the view route with the same ID
  res.redirect(`/complaints/view/${req.params.id}`);
});

// Edit complaint form
router.get('/edit/:id', ensureAuthenticated, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    
    if (!complaint) {
      req.flash('error_msg', 'Complaint not found');
      return res.redirect('/complaints/my-complaints');
    }

    // Check if the user is the owner of the complaint
    if (complaint.user.toString() !== req.user.id) {
      req.flash('error_msg', 'Not authorized');
      return res.redirect('/complaints/my-complaints');
    }

    res.render('complaints/edit', {
      title: 'Edit Complaint',
      complaint,
      user: req.user
    });
  } catch (error) {
    console.error('Error fetching complaint for edit:', error);
    req.flash('error_msg', 'An error occurred while fetching the complaint');
    res.redirect('/complaints/my-complaints');
  }
});

// Update complaint
router.post('/edit/:id', ensureAuthenticated, upload.array('images', 5), async (req, res) => {
  try {
    const { title, description, category, address, ward, lat, lng } = req.body;
    
    // Find the complaint
    const complaint = await Complaint.findById(req.params.id);
    
    if (!complaint) {
      req.flash('error_msg', 'Complaint not found');
      return res.redirect('/complaints/my-complaints');
    }

    // Check if the user is the owner of the complaint
    if (complaint.user.toString() !== req.user.id) {
      req.flash('error_msg', 'Not authorized');
      return res.redirect('/complaints/my-complaints');
    }

    // Process new uploaded images
    const newImages = [];
    if (req.files) {
      req.files.forEach(file => {
        newImages.push(`/uploads/complaints/${file.filename}`);
      });
    }

    // Update complaint
    complaint.title = title;
    complaint.description = description;
    complaint.category = category;
    complaint.location.address = address;
    complaint.location.ward = ward;
    complaint.location.coordinates.lat = lat || complaint.location.coordinates.lat;
    complaint.location.coordinates.lng = lng || complaint.location.coordinates.lng;
    
    // Add new images to existing ones
    if (newImages.length > 0) {
      complaint.images = [...complaint.images, ...newImages];
    }
    
    complaint.updatedAt = Date.now();

    await complaint.save();
    
    req.flash('success_msg', 'Complaint updated successfully');
    res.redirect(`/complaints/view/${req.params.id}`);
  } catch (error) {
    console.error('Error updating complaint:', error);
    req.flash('error_msg', 'An error occurred while updating your complaint');
    res.redirect(`/complaints/edit/${req.params.id}`);
  }
});

// Add comment to complaint
router.post('/comment/:id', ensureAuthenticated, async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text) {
      req.flash('error_msg', 'Comment cannot be empty');
      return res.redirect(`/complaints/view/${req.params.id}`);
    }

    const complaint = await Complaint.findById(req.params.id);
    
    if (!complaint) {
      req.flash('error_msg', 'Complaint not found');
      return res.redirect('/complaints');
    }

    // Add comment
    complaint.comments.push({
      text,
      user: req.user.id
    });

    await complaint.save();
    
    req.flash('success_msg', 'Comment added successfully');
    res.redirect(`/complaints/view/${req.params.id}`);
  } catch (error) {
    console.error('Error adding comment:', error);
    req.flash('error_msg', 'An error occurred while adding your comment');
    res.redirect(`/complaints/view/${req.params.id}`);
  }
});

// Search complaints
router.get('/search', async (req, res) => {
  try {
    const { query, category, status, ward } = req.query;
    
    // Build search criteria
    const searchCriteria = {};
    
    if (query) {
      searchCriteria.$or = [
        { title: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } }
      ];
    }
    
    if (category) {
      searchCriteria.category = category;
    }
    
    if (status) {
      searchCriteria.status = status;
    }
    
    if (ward) {
      searchCriteria['location.ward'] = ward;
    }
    
    const complaints = await Complaint.find(searchCriteria)
      .sort({ createdAt: -1 })
      .populate('user', 'name');
    
    res.render('complaints/search', {
      title: 'Search Results',
      complaints,
      searchParams: req.query,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error searching complaints:', error);
    req.flash('error_msg', 'An error occurred while searching complaints');
    res.redirect('/complaints');
  }
});

module.exports = router; 