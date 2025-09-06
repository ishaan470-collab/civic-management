const fs = require('fs');
const path = require('path');

// Get the views directory
const viewsDir = path.join(__dirname, 'views');

// List of specific files with footer includes
const specificFiles = [
  path.join(viewsDir, 'reset-password.ejs'),
  path.join(viewsDir, 'forgot-password.ejs')
];

// Process each file
let modifiedFiles = 0;

specificFiles.forEach(filePath => {
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Remove the specific footer include pattern
    const originalContent = content;
    content = content.replace(/<%[-\s]*include\s*\(\s*['"]partials\/footer['"]\s*\)\s*%>/g, '');
    
    // Write back to file if the content changed
    if (content !== originalContent) {
      fs.writeFileSync(filePath, content);
      modifiedFiles++;
      console.log(`Removed footer include from: ${filePath}`);
    }
  }
});

console.log(`Modified ${modifiedFiles} files to remove footer includes`); 