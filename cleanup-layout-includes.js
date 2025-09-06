const fs = require('fs');
const path = require('path');

const viewsDir = path.join(__dirname, 'views');

// List of views to update
const viewsToUpdate = [
  'reset-password.ejs',
  'forgot-password.ejs',
  'hospitals/book-appointment.ejs',
  'complaints/my-complaints.ejs',
  'hospitals/view.ejs',
  'complaints/view.ejs'
];

// Update each view
viewsToUpdate.forEach(viewFile => {
  const filePath = path.join(viewsDir, viewFile);
  
  // Read the file content
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Remove the layout include
  content = content.replace(/<%- include\(['"]\.\.?\/layout['"]\) %>\s*\n+/g, '');
  
  // Write the updated content back to the file
  fs.writeFileSync(filePath, content);
  
  console.log(`Cleaned up ${viewFile}`);
}); 