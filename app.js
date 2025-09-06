const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const flash = require('connect-flash');
const passport = require('passport');
const dotenv = require('dotenv');
const expressLayouts = require('express-ejs-layouts');
const cookieParser = require('cookie-parser');

// Load environment variables
dotenv.config();

// Initialize app
const app = express();
const PORT = process.env.PORT || 4001;

// Passport config
require('./config/passport')(passport);

// Connect to MongoDB (locally)
mongoose.connect('mongodb://localhost:27017/kanpur_civic_portal', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.log('MongoDB connection error:', err));

// Set the view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// EJS Layouts
app.use(expressLayouts);
app.set('layout', './layout');
app.set('layout extractScripts', true);
app.set('layout extractStyles', true);

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
// Serve locales for client-side access
app.use('/locales', express.static(path.join(__dirname, 'locales')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'kanpur-civic-portal-secret-key-for-auth',
  resave: false,
  saveUninitialized: false, // Don't save uninitialized sessions
  store: MongoStore.create({
    mongoUrl: 'mongodb://localhost:27017/kanpur_civic_portal',
    ttl: 14 * 24 * 60 * 60, // Default: 14 days in seconds
    autoRemove: 'native',
    crypto: {
      secret: process.env.SESSION_SECRET || 'kanpur-civic-portal-secret-key-for-auth'
    }
  }),
  cookie: {
    secure: process.env.NODE_ENV === 'production', // Only use secure cookies in production
    maxAge: 24 * 60 * 60 * 1000, // Default to 1 day
    httpOnly: true, // Prevent JavaScript access to cookies
    path: '/' // Make cookies available throughout the site
  },
  name: 'kcp_session_id' // Custom session name for better security
}));

// Flash messages
app.use(flash());

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Simple language middleware
app.use((req, res, next) => {
  // Create a simple translation helper
  res.locals.t = function(key) {
    const lang = res.locals.lang || 'en';
    try {
      // Simple key path resolver
      const keys = key.split('.');
      let value = require(`./locales/${lang}/translation.json`);
      
      for (const k of keys) {
        value = value[k];
        if (!value) break;
      }
      
      if (!value && lang !== 'en') {
        // Fallback to English if translation not found in selected language
        value = require('./locales/en/translation.json');
        for (const k of keys) {
          value = value[k];
          if (!value) break;
        }
      }
      
      return value || key;
    } catch (err) {
      console.error(`Translation error for key ${key} in language ${lang}:`, err.message);
      return key;
    }
  };
  
  // Add a text translator function for on-the-fly translation
  res.locals.translateText = function(text) {
    const lang = res.locals.lang || 'en';
    if (lang === 'en') return text; // No translation needed for English
    
    try {
      // Load common phrases from translation file
      const translations = require(`./locales/${lang}/translation.json`);
      
      // Check if there's a direct match in the common phrases section
      if (translations.common && translations.common[text]) {
        return translations.common[text];
      }
      
      // Check entire translation object for matching text values
      for (const section in translations) {
        for (const key in translations[section]) {
          if (translations[section][key] === text) {
            return translations[section][key];
          }
        }
      }
      
      // No translation found, return original text
      return text;
    } catch (err) {
      console.error(`Translation error for text "${text}" in language ${lang}:`, err.message);
      return text;
    }
  };
  
  next();
});

// Global variables
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.error = req.flash('error');
  
  res.locals.user = req.user || (req.session && req.session.user) || null;
  
  // Set language from query parameter or cookie
  if (req.query.lang && ['en', 'hi', 'bn'].includes(req.query.lang)) {
    // If lang query param exists, update cookie
    res.cookie('lang', req.query.lang, { maxAge: 30 * 24 * 60 * 60 * 1000 }); // 30 days
    res.locals.lang = req.query.lang;
  } else if (req.cookies.lang && ['en', 'hi', 'bn'].includes(req.cookies.lang)) {
    // If no query param but cookie exists, use cookie
    res.locals.lang = req.cookies.lang;
  } else {
    // Default language
    res.locals.lang = 'en';
  }
  
  // Also set html lang attribute value
  res.locals.currentLanguage = res.locals.lang;
  
  next();
});

// Routes
const indexRoutes = require('./routes/index');
const authRoutes = require('./routes/auth');
const complaintRoutes = require('./routes/complaints');
const hospitalRoutes = require('./routes/hospitals');
const emergencyRoutes = require('./routes/emergency');
const trackingRoutes = require('./routes/tracking');
const municipalityRoutes = require('./routes/municipality');
const policeRoutes = require('./routes/police');

app.use('/', indexRoutes);
app.use('/auth', authRoutes);
app.use('/complaints', complaintRoutes);
app.use('/hospitals', hospitalRoutes);
app.use('/emergency', emergencyRoutes);
app.use('/tracking', trackingRoutes);
app.use('/municipality', municipalityRoutes);
app.use('/police', policeRoutes);

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}).on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Try a different port.`);
  } else {
    console.error('Error starting server:', error);
  }
}); 