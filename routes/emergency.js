const express = require('express');
const router = express.Router();
const EmergencyContact = require('../models/EmergencyContact');

// Emergency services home page
router.get('/', async (req, res) => {
  try {
    // Get emergency contacts grouped by category
    const emergencyContacts = await EmergencyContact.find({ isActive: true }).sort({ category: 1, name: 1 });
    
    // Organize contacts by category
    const contactsByCategory = {};
    emergencyContacts.forEach(contact => {
      if (!contactsByCategory[contact.category]) {
        contactsByCategory[contact.category] = [];
      }
      contactsByCategory[contact.category].push(contact);
    });
    
    res.render('emergency/index', {
      title: 'Emergency Services',
      contactsByCategory,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error fetching emergency contacts:', error);
    req.flash('error_msg', 'An error occurred while fetching emergency contacts');
    res.redirect('/');
  }
});

// View emergency contact details
router.get('/contact/:id', async (req, res) => {
  try {
    const contact = await EmergencyContact.findById(req.params.id);
    
    if (!contact || !contact.isActive) {
      req.flash('error_msg', 'Emergency contact not found');
      return res.redirect('/emergency');
    }
    
    res.render('emergency/contact-details', {
      title: contact.name,
      contact,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error fetching emergency contact details:', error);
    req.flash('error_msg', 'An error occurred while fetching emergency contact details');
    res.redirect('/emergency');
  }
});

// Search emergency contacts
router.get('/search', async (req, res) => {
  try {
    const { query, category } = req.query;
    
    // Build search criteria
    const searchCriteria = { isActive: true };
    
    if (query) {
      searchCriteria.$or = [
        { name: { $regex: query, $options: 'i' } },
        { address: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } }
      ];
    }
    
    if (category && category !== 'All') {
      searchCriteria.category = category;
    }
    
    const contacts = await EmergencyContact.find(searchCriteria).sort({ category: 1, name: 1 });
    
    res.render('emergency/search', {
      title: 'Emergency Contact Search',
      contacts,
      searchParams: req.query,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error searching emergency contacts:', error);
    req.flash('error_msg', 'An error occurred while searching emergency contacts');
    res.redirect('/emergency');
  }
});

// Emergency services by category
router.get('/category/:category', async (req, res) => {
  try {
    const category = req.params.category;
    
    const contacts = await EmergencyContact.find({
      category,
      isActive: true
    }).sort({ name: 1 });
    
    if (contacts.length === 0) {
      req.flash('error_msg', 'No emergency contacts found in this category');
      return res.redirect('/emergency');
    }
    
    res.render('emergency/category', {
      title: `${category} Emergency Services`,
      category,
      contacts,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error fetching emergency contacts by category:', error);
    req.flash('error_msg', 'An error occurred while fetching emergency contacts');
    res.redirect('/emergency');
  }
});

// Emergency services by ward
router.get('/ward/:ward', async (req, res) => {
  try {
    const ward = req.params.ward;
    
    const contacts = await EmergencyContact.find({
      ward,
      isActive: true
    }).sort({ category: 1, name: 1 });
    
    if (contacts.length === 0) {
      req.flash('error_msg', 'No emergency contacts found in this ward');
      return res.redirect('/emergency');
    }
    
    res.render('emergency/ward', {
      title: `Emergency Services in Ward ${ward}`,
      ward,
      contacts,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error fetching emergency contacts by ward:', error);
    req.flash('error_msg', 'An error occurred while fetching emergency contacts');
    res.redirect('/emergency');
  }
});

// Emergency helplines
router.get('/helplines', (req, res) => {
  const helplines = [
    { name: 'Police Control Room', number: '100' },
    { name: 'Fire Brigade', number: '101' },
    { name: 'Ambulance', number: '108' },
    { name: 'Women Helpline', number: '1090' },
    { name: 'Child Helpline', number: '1098' },
    { name: 'Senior Citizen Helpline', number: '1091' },
    { name: 'Disaster Management', number: '1070' },
    { name: 'Railway Enquiry', number: '139' },
    { name: 'Anti-Corruption Helpline', number: '1064' },
    { name: 'Tourist Helpline', number: '1363' },
    { name: 'Gas Leakage', number: '1906' },
    { name: 'Road Accident Emergency', number: '1073' }
  ];
  
  res.render('emergency/helplines', {
    title: 'Emergency Helplines',
    helplines,
    user: req.user || null
  });
});

// Emergency guidelines
router.get('/guidelines', (req, res) => {
  res.render('emergency/guidelines', {
    title: 'Emergency Guidelines',
    user: req.user || null
  });
});

// Emergency map view
router.get('/map', async (req, res) => {
  try {
    const contacts = await EmergencyContact.find({ 
      isActive: true,
      'location.lat': { $exists: true, $ne: null },
      'location.lng': { $exists: true, $ne: null }
    });
    
    res.render('emergency/map', {
      title: 'Emergency Services Map',
      contacts,
      user: req.user || null
    });
  } catch (error) {
    console.error('Error fetching emergency contacts for map:', error);
    req.flash('error_msg', 'An error occurred while loading the emergency map');
    res.redirect('/emergency');
  }
});

module.exports = router; 