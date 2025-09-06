const express = require('express');
const router = express.Router();
const Municipality = require('../models/Municipality');

// Municipality home page
router.get('/', async (req, res) => {
  try {
    // Get all municipality wards
    const wards = await Municipality.find().sort({ ward: 1 });
    
    res.render('municipality/index', {
      title: 'Municipality Information',
      wards,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error fetching municipality information:', error);
    req.flash('error_msg', 'An error occurred while fetching municipality information');
    res.redirect('/');
  }
});

// View ward details
router.get('/ward/:ward', async (req, res) => {
  try {
    const wardInfo = await Municipality.findOne({ ward: req.params.ward });
    
    if (!wardInfo) {
      req.flash('error_msg', 'Ward information not found');
      return res.redirect('/municipality');
    }
    
    res.render('municipality/ward-details', {
      title: `Ward ${wardInfo.ward} - ${wardInfo.name}`,
      wardInfo,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error fetching ward details:', error);
    req.flash('error_msg', 'An error occurred while fetching ward details');
    res.redirect('/municipality');
  }
});

// View corporator details
router.get('/corporator/:ward', async (req, res) => {
  try {
    const wardInfo = await Municipality.findOne({ ward: req.params.ward });
    
    if (!wardInfo) {
      req.flash('error_msg', 'Ward information not found');
      return res.redirect('/municipality');
    }
    
    res.render('municipality/corporator', {
      title: `Corporator - Ward ${wardInfo.ward}`,
      wardInfo,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error fetching corporator details:', error);
    req.flash('error_msg', 'An error occurred while fetching corporator details');
    res.redirect('/municipality');
  }
});

// View ward services
router.get('/services/:ward', async (req, res) => {
  try {
    const wardInfo = await Municipality.findOne({ ward: req.params.ward });
    
    if (!wardInfo) {
      req.flash('error_msg', 'Ward information not found');
      return res.redirect('/municipality');
    }
    
    res.render('municipality/services', {
      title: `Municipal Services - Ward ${wardInfo.ward}`,
      wardInfo,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error fetching ward services:', error);
    req.flash('error_msg', 'An error occurred while fetching ward services');
    res.redirect('/municipality');
  }
});

// View ward announcements
router.get('/announcements/:ward', async (req, res) => {
  try {
    const wardInfo = await Municipality.findOne({ ward: req.params.ward });
    
    if (!wardInfo) {
      req.flash('error_msg', 'Ward information not found');
      return res.redirect('/municipality');
    }
    
    // Filter out expired or inactive announcements
    const activeAnnouncements = wardInfo.announcements.filter(announcement => {
      return announcement.isActive && 
             (!announcement.expiryDate || new Date(announcement.expiryDate) > new Date());
    });
    
    res.render('municipality/announcements', {
      title: `Announcements - Ward ${wardInfo.ward}`,
      wardInfo,
      announcements: activeAnnouncements,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error fetching ward announcements:', error);
    req.flash('error_msg', 'An error occurred while fetching ward announcements');
    res.redirect('/municipality');
  }
});

// View ward projects
router.get('/projects/:ward', async (req, res) => {
  try {
    const wardInfo = await Municipality.findOne({ ward: req.params.ward });
    
    if (!wardInfo) {
      req.flash('error_msg', 'Ward information not found');
      return res.redirect('/municipality');
    }
    
    res.render('municipality/projects', {
      title: `Development Projects - Ward ${wardInfo.ward}`,
      wardInfo,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error fetching ward projects:', error);
    req.flash('error_msg', 'An error occurred while fetching ward projects');
    res.redirect('/municipality');
  }
});

// View all announcements from all wards
router.get('/all-announcements', async (req, res) => {
  try {
    const municipalities = await Municipality.find();
    
    // Collect all active announcements from all wards
    let allAnnouncements = [];
    
    municipalities.forEach(municipality => {
      const activeAnnouncements = municipality.announcements.filter(announcement => {
        return announcement.isActive && 
               (!announcement.expiryDate || new Date(announcement.expiryDate) > new Date());
      });
      
      // Add ward information to each announcement
      activeAnnouncements.forEach(announcement => {
        allAnnouncements.push({
          ...announcement.toObject(),
          wardName: municipality.name,
          wardNumber: municipality.ward
        });
      });
    });
    
    // Sort by date, most recent first
    allAnnouncements.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    res.render('municipality/all-announcements', {
      title: 'All Municipal Announcements',
      announcements: allAnnouncements,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error fetching all announcements:', error);
    req.flash('error_msg', 'An error occurred while fetching announcements');
    res.redirect('/municipality');
  }
});

// View all projects from all wards
router.get('/all-projects', async (req, res) => {
  try {
    const municipalities = await Municipality.find();
    
    // Collect all projects from all wards
    let allProjects = [];
    
    municipalities.forEach(municipality => {
      // Add ward information to each project
      municipality.projects.forEach(project => {
        allProjects.push({
          ...project.toObject(),
          wardName: municipality.name,
          wardNumber: municipality.ward
        });
      });
    });
    
    // Sort by status priority: In Progress, Planning, Delayed, Completed, Cancelled
    const statusPriority = {
      'In Progress': 1,
      'Planning': 2,
      'Delayed': 3,
      'Completed': 4,
      'Cancelled': 5
    };
    
    allProjects.sort((a, b) => {
      return statusPriority[a.status] - statusPriority[b.status];
    });
    
    res.render('municipality/all-projects', {
      title: 'All Municipal Projects',
      projects: allProjects,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error fetching all projects:', error);
    req.flash('error_msg', 'An error occurred while fetching projects');
    res.redirect('/municipality');
  }
});

// Municipality map view
router.get('/map', async (req, res) => {
  try {
    const wards = await Municipality.find({
      'boundaries.coordinates': { $exists: true, $ne: [] }
    });
    
    res.render('municipality/map', {
      title: 'Municipality Ward Map',
      wards,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error fetching ward boundaries for map:', error);
    req.flash('error_msg', 'An error occurred while loading the ward map');
    res.redirect('/municipality');
  }
});

// Search municipality information
router.get('/search', async (req, res) => {
  try {
    const { query, service } = req.query;
    
    // Build search criteria
    let municipalities = [];
    
    if (query) {
      // Search by ward name or number
      const wardMatches = await Municipality.find({
        $or: [
          { name: { $regex: query, $options: 'i' } },
          { ward: { $regex: query, $options: 'i' } },
          { 'corporator.name': { $regex: query, $options: 'i' } }
        ]
      });
      
      municipalities = [...wardMatches];
    }
    
    if (service) {
      // Search by service name
      const serviceMatches = await Municipality.find({
        'services.name': { $regex: service, $options: 'i' }
      });
      
      // If we already have results from the query search, filter them further
      if (query) {
        municipalities = municipalities.filter(ward => 
          serviceMatches.some(match => match.ward === ward.ward)
        );
      } else {
        municipalities = [...serviceMatches];
      }
    }
    
    res.render('municipality/search', {
      title: 'Municipality Search Results',
      wards: municipalities,
      searchParams: req.query,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error searching municipality information:', error);
    req.flash('error_msg', 'An error occurred while searching');
    res.redirect('/municipality');
  }
});

module.exports = router; 