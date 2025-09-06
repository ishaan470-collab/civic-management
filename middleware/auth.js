/**
 * Middleware to ensure a user is authenticated
 * If the user is authenticated, continue with the request
 * If not, redirect to the login page with an error message
 */
const ensureAuthenticated = (req, res, next) => {
  // Log the authentication status for debugging
  console.log('Authentication check:');
  console.log('- req.isAuthenticated():', typeof req.isAuthenticated === 'function' ? req.isAuthenticated() : 'Not a function');
  console.log('- req.session.isAuth:', req.session ? req.session.isAuth : 'No session');
  console.log('- req.user:', req.user ? 'exists' : 'undefined');
  console.log('- req.session.user:', req.session && req.session.user ? 'exists' : 'undefined');
  
  // Check for authentication through multiple methods
  if (
    // Passport authentication
    (typeof req.isAuthenticated === 'function' && req.isAuthenticated()) ||
    // Session authentication
    (req.session && req.session.isAuth) ||
    // Check for user object (another way Passport might store the user)
    req.user
  ) {
    // If user exists in session but not in req.user, copy it to req.user for consistency
    if (!req.user && req.session && req.session.user) {
      req.user = req.session.user;
    }
    
    return next();
  }
  
  req.flash('error_msg', 'Please log in to access this resource');
  res.redirect('/auth/login');
};

module.exports = { ensureAuthenticated }; 