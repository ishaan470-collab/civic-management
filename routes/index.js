const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middleware/auth');
const statisticsHelper = require('../lib/statisticsHelper');

// Home page route
router.get('/', async (req, res) => {
  let stats = {
    complaintResolutionRate: 85,
    appointmentSuccessRate: 92, 
    firProcessingRate: 78
  };
  
  try {
    // Try to get formatted statistics
    const statistics = await statisticsHelper.getFormattedStatistics();
    
    // Calculate percentages safely
    if (statistics && statistics.complaints && statistics.appointments && statistics.firs) {
      if (statistics.complaints.total > 0) {
        stats.complaintResolutionRate = ((statistics.complaints.resolved / statistics.complaints.total) * 100).toFixed(0);
      }
      
      if (statistics.appointments.total > 0) {
        stats.appointmentSuccessRate = ((statistics.appointments.completed / statistics.appointments.total) * 100).toFixed(0);
      }
      
      if (statistics.firs.total > 0) {
        stats.firProcessingRate = ((statistics.firs.closed / statistics.firs.total) * 100).toFixed(0);
      }
    }
  } catch (err) {
    console.error('Error loading homepage statistics:', err);
    // Use the default stats
  }
  
  res.render('index', { 
    title: res.locals.t('pages.home.title'),
    user: req.user || null,
    stats
  });
});

// About page route
router.get('/about', (req, res) => {
  res.render('about', { 
    title: 'About Us',
    user: req.user || null
  });
});

// Contact page route
router.get('/contact', (req, res) => {
  res.render('contact', { 
    title: 'Contact Us',
    user: req.user || null
  });
});

// Dashboard route - removed authentication check to handle redirection gracefully
router.get('/dashboard', (req, res) => {
  // If user is not authenticated, they'll still see the dashboard with a login prompt
  res.render('dashboard', { 
    title: 'Dashboard',
    user: req.user || null
  });
});

// Add this route anywhere in the file
router.get('/language-test', (req, res) => {
  res.render('language-test-page', { 
    title: 'Language Test',
    req: req
  });
});

// Debug route - remove in production
router.get('/debug-session', (req, res) => {
  res.json({
    sessionID: req.sessionID,
    session: req.session,
    isAuthenticated: req.isAuthenticated(),
    user: req.user,
    sessionCookie: {
      maxAge: req.session.cookie.maxAge,
      expires: req.session.cookie.expires,
      originalMaxAge: req.session.cookie.originalMaxAge
    }
  });
});

module.exports = router; 