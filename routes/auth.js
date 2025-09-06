const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const passport = require('passport');
const crypto = require('crypto');
const { check, validationResult } = require('express-validator');
const User = require('../models/User');
const Token = require('../models/Token');
const sendEmail = require('../utils/sendEmail');
const { ensureAuthenticated } = require('../middleware/auth');

// User registration
router.get('/register', (req, res) => {
  if (req.session.isAuth) {
    return res.redirect('/dashboard');
  }
  res.render('auth/register', {
    title: 'Register',
    user: req.user || null
  });
});

router.post('/register', [
  check('name', 'Name is required').not().isEmpty(),
  check('email', 'Please include a valid email').isEmail(),
  check('password', 'Please enter a password with 8 or more characters').isLength({ min: 8 })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('auth/register', { 
      errors: errors.array(),
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      address: req.body.address,
      ward: req.body.ward,
      preferredLanguage: req.body.preferredLanguage,
      user: req.user || null
    });
  }

  const { name, email, password, phone, address, ward, preferredLanguage } = req.body;

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      errors.push({ msg: 'Email is already registered' });
      return res.render('auth/register', {
        title: 'Register',
        errors,
        name,
        email,
        phone,
        address,
        ward,
        preferredLanguage,
        user: req.user || null
      });
    }

    // Create new user
    const newUser = new User({
      name,
      email,
      password,
      phone,
      address,
      ward,
      preferredLanguage: preferredLanguage || 'English'
    });

    // Hash password
    const salt = await bcrypt.genSalt(10);
    newUser.password = await bcrypt.hash(password, salt);

    // Save user
    await newUser.save();
    req.flash('success_msg', 'You are now registered and can log in');
    res.redirect('/auth/login');
  } catch (error) {
    console.error('Registration error:', error);
    req.flash('error_msg', 'An error occurred during registration');
    res.redirect('/auth/register');
  }
});

// User login
router.get('/login', (req, res) => {
  if (req.session.isAuth) {
    return res.redirect('/dashboard');
  }
  res.render('auth/login', {
    title: 'Login',
    user: req.user || null
  });
});

router.post('/login', [
  check('email', 'Please include a valid email').isEmail(),
  check('password', 'Password is required').exists()
], async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('auth/login', { 
      errors: errors.array(),
      email: req.body.email 
    });
  }

  // Get remember me value and log it
  const rememberMe = req.body.remember === 'on';
  console.log('Remember me checkbox value:', req.body.remember);
  console.log('Remember me setting:', rememberMe);

  // Use both passport and manual authentication to ensure login works
  passport.authenticate('local', (err, user, info) => {
    if (err) {
      console.error('Passport error:', err);
      return res.render('auth/login', { 
        errors: [{ msg: 'Server error. Please try again later.' }],
        email: req.body.email 
      });
    }
    
    if (!user) {
      // Fallback to manual authentication
      manualAuthenticate(req, res);
      return;
    }
    
    // If passport auth succeeds, log in with req.login
    req.login(user, (err) => {
      if (err) {
        console.error('Login error:', err);
        return res.render('auth/login', { 
          errors: [{ msg: 'Server error during login.' }],
          email: req.body.email 
        });
      }
      
      // Also set session variables for compatibility
      req.session.isAuth = true;
      req.session.user = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role || 'user'
      };

      // If remember me is checked, set a longer session
      if (rememberMe) {
        // 30 days in milliseconds
        req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000;
        console.log('Setting session to last for 30 days');
      } else {
        // Set a specific session length for regular sessions
        req.session.cookie.maxAge = 24 * 60 * 60 * 1000; // 24 hours
        console.log('Setting session to last for 24 hours');
      }
      
      console.log('User logged in successfully via Passport:', user.email, rememberMe ? '(with Remember Me)' : '');
      return res.redirect('/dashboard');
    });
  })(req, res, next);
});

// Manual authentication function as fallback
async function manualAuthenticate(req, res) {
  try {
    const { email, password } = req.body;
    const rememberMe = req.body.remember === 'on';
    console.log('[Manual Auth] Remember me checkbox value:', req.body.remember);
    console.log('[Manual Auth] Remember me setting:', rememberMe);
    
    // Check if user exists
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.render('auth/login', { 
        errors: [{ msg: 'Invalid credentials' }],
        email 
      });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
      return res.render('auth/login', { 
        errors: [{ msg: 'Invalid credentials' }],
        email 
      });
    }

    // Set session
    req.session.isAuth = true;
    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role || 'user'
    };

    // If remember me is checked, set a longer session
    if (rememberMe) {
      // 30 days in milliseconds
      req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000;
      console.log('[Manual Auth] Setting session to last for 30 days');
    } else {
      // Set a specific session length for regular sessions
      req.session.cookie.maxAge = 24 * 60 * 60 * 1000; // 24 hours
      console.log('[Manual Auth] Setting session to last for 24 hours');
    }

    console.log('User logged in successfully via manual auth:', email, rememberMe ? '(with Remember Me)' : '');
    return res.redirect('/dashboard');
  } catch (err) {
    console.error('Manual authentication error:', err);
    return res.status(500).render('auth/login', { 
      errors: [{ msg: 'Server error. Please try again later.' }],
      email: req.body.email
    });
  }
}

// User logout
router.get('/logout', ensureAuthenticated, (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.redirect('/dashboard');
    }
    req.flash('success_msg', 'You are logged out');
    res.redirect('/auth/login');
  });
});

// User profile
router.get('/profile', ensureAuthenticated, (req, res) => {
  res.render('auth/profile', {
    title: 'My Profile',
    user: req.user
  });
});

router.post('/profile', ensureAuthenticated, async (req, res) => {
  const { name, phone, address, ward, preferredLanguage } = req.body;
  
  try {
    await User.findByIdAndUpdate(req.user.id, {
      name,
      phone,
      address,
      ward,
      preferredLanguage
    });
    
    req.flash('success_msg', 'Profile updated successfully');
    res.redirect('/auth/profile');
  } catch (error) {
    console.error('Profile update error:', error);
    req.flash('error_msg', 'An error occurred while updating your profile');
    res.redirect('/auth/profile');
  }
});

// Change password
router.get('/change-password', ensureAuthenticated, (req, res) => {
  res.render('auth/change-password', {
    title: 'Change Password',
    user: req.user
  });
});

router.post('/change-password', ensureAuthenticated, async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  let errors = [];

  // Check required fields
  if (!currentPassword || !newPassword || !confirmPassword) {
    errors.push({ msg: 'Please fill in all fields' });
  }

  // Check passwords match
  if (newPassword !== confirmPassword) {
    errors.push({ msg: 'New passwords do not match' });
  }

  // Check password length
  if (newPassword.length < 6) {
    errors.push({ msg: 'Password should be at least 6 characters' });
  }

  if (errors.length > 0) {
    return res.render('auth/change-password', {
      title: 'Change Password',
      errors,
      user: req.user
    });
  }

  try {
    // Get user
    const user = await User.findById(req.user.id);

    // Check current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      errors.push({ msg: 'Current password is incorrect' });
      return res.render('auth/change-password', {
        title: 'Change Password',
        errors,
        user: req.user
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);

    // Save user with new password
    await user.save();
    req.flash('success_msg', 'Password changed successfully');
    res.redirect('/auth/profile');
  } catch (error) {
    console.error('Password change error:', error);
    req.flash('error_msg', 'An error occurred while changing your password');
    res.redirect('/auth/change-password');
  }
});

// @route   GET /auth/forgot-password
// @desc    Render forgot password page
// @access  Public
router.get('/forgot-password', (req, res) => {
  if (req.session.isAuth) {
    return res.redirect('/dashboard');
  }
  res.render('auth/forgot-password');
});

// @route   POST /auth/forgot-password
// @desc    Send password reset email
// @access  Public
router.post('/forgot-password', [
  check('email', 'Please include a valid email').isEmail()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('auth/forgot-password', { 
      errors: errors.array(),
      email: req.body.email 
    });
  }

  const { email } = req.body;

  try {
    // Check if user exists
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.render('auth/forgot-password', {
        success: 'If an account with that email exists, a password reset link has been sent.'
      });
    }

    // Generate reset token
    let token = await Token.findOne({ userId: user._id });
    if (token) await token.deleteOne();
    
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hash = await bcrypt.hash(resetToken, 10);
    
    await new Token({
      userId: user._id,
      token: hash,
      createdAt: Date.now()
    }).save();

    // Create reset URL
    const resetUrl = `${req.protocol}://${req.get('host')}/auth/reset-password/${resetToken}`;

    // Send email
    const message = `
      <h1>Password Reset Request</h1>
      <p>You requested to reset your password.</p>
      <p>Please click the link below to reset your password:</p>
      <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px;">Reset Password</a>
      <p>If you did not request this, please ignore this email and your password will remain unchanged.</p>
      <p>This link will expire in 1 hour.</p>
    `;
    
    await sendEmail({
      to: user.email,
      subject: 'Password Reset Request',
      html: message
    });

    return res.render('auth/forgot-password', {
      success: 'If an account with that email exists, a password reset link has been sent.'
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).render('auth/forgot-password', { 
      errors: [{ msg: 'Server error. Please try again later.' }],
      email 
    });
  }
});

// @route   GET /auth/reset-password/:token
// @desc    Render reset password page
// @access  Public
router.get('/reset-password/:token', async (req, res) => {
  try {
    res.render('auth/reset-password', { token: req.params.token });
  } catch (err) {
    console.error(err.message);
    res.status(500).render('auth/forgot-password', { 
      errors: [{ msg: 'Server error. Please try again later.' }]
    });
  }
});

// @route   POST /auth/reset-password/:token
// @desc    Reset password
// @access  Public
router.post('/reset-password/:token', [
  check('password', 'Password must be at least 8 characters').isLength({ min: 8 }),
  check('password2').custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error('Passwords do not match');
    }
    return true;
  })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('auth/reset-password', { 
      errors: errors.array(),
      token: req.params.token 
    });
  }

  try {
    // Find all tokens and find the correct one
    const resetToken = req.params.token;
    const tokens = await Token.find({});
    
    let tokenDoc = null;
    for (const doc of tokens) {
      const isValid = await bcrypt.compare(resetToken, doc.token);
      if (isValid) {
        tokenDoc = doc;
        break;
      }
    }
    
    if (!tokenDoc) {
      return res.render('auth/reset-password', { 
        errors: [{ msg: 'Invalid or expired token' }],
        token: resetToken
      });
    }
    
    // Check if token is expired (1 hour)
    const isExpired = tokenDoc.createdAt.getTime() + 3600000 < Date.now();
    if (isExpired) {
      await tokenDoc.deleteOne();
      return res.render('auth/reset-password', { 
        errors: [{ msg: 'Token has expired' }],
        token: resetToken
      });
    }

    // Get user
    const user = await User.findById(tokenDoc.userId);
    if (!user) {
      return res.render('auth/reset-password', { 
        errors: [{ msg: 'User not found' }],
        token: resetToken
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(req.body.password, salt);
    await user.save();
    
    // Delete token
    await tokenDoc.deleteOne();

    return res.redirect('/auth/login?reset=true');
  } catch (err) {
    console.error(err.message);
    res.status(500).render('auth/reset-password', { 
      errors: [{ msg: 'Server error. Please try again later.' }],
      token: req.params.token
    });
  }
});

module.exports = router; 