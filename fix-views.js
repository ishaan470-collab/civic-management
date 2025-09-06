const fs = require('fs');
const path = require('path');

const viewsDir = path.join(__dirname, 'views');

// Create an array of common English words/phrases and their translation keys
const commonPhrases = [
  { text: "Home", key: "navbar.home" },
  { text: "Services", key: "navbar.services" },
  { text: "Civic Complaints", key: "navbar.complaints" },
  { text: "Police FIR", key: "navbar.police" },
  { text: "Hospital Appointments", key: "navbar.hospitals" },
  { text: "Emergency Services", key: "navbar.emergency" },
  { text: "Municipality Info", key: "navbar.municipality" },
  { text: "Track Complaints", key: "navbar.track" },
  { text: "Statistics", key: "navbar.statistics" },
  { text: "About", key: "navbar.about" },
  { text: "Contact", key: "navbar.contact" },
  { text: "Login", key: "actions.login" },
  { text: "Register", key: "actions.register" },
  { text: "Logout", key: "actions.logout" },
  { text: "Submit", key: "actions.submit" },
  { text: "Cancel", key: "actions.cancel" },
  { text: "Search", key: "actions.search" },
  { text: "Filter", key: "actions.filter" },
  { text: "Update", key: "actions.update" },
  { text: "Delete", key: "actions.delete" },
  { text: "Back", key: "actions.back" },
  { text: "My Dashboard", key: "common.myDashboard" },
  { text: "Profile", key: "common.profile" },
  { text: "My Complaints", key: "common.myComplaints" },
  { text: "My Appointments", key: "common.myAppointments" },
  { text: "View Details", key: "common.viewDetails" },
  { text: "File a Complaint", key: "common.fileComplaint" },
  { text: "File New FIR", key: "common.fileNewFIR" },
  { text: "Book Appointment", key: "common.bookAppointment" },
  { text: "Track Status", key: "common.trackStatus" },
  { text: "Police Services", key: "pages.police.title" },
  { text: "Hospital Services", key: "pages.hospitals.title" },
  { text: "Civic Complaints", key: "pages.complaints.title" }
];

// Function to recursively get all EJS files
function getAllFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);

  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      getAllFiles(filePath, fileList);
    } else if (path.extname(file) === '.ejs') {
      fileList.push(filePath);
    }
  });

  return fileList;
}

// Get all EJS files
const allEjsFiles = getAllFiles(viewsDir);

// Skip layout.ejs since we've already updated it
const filesToProcess = allEjsFiles.filter(file => !file.endsWith('layout.ejs'));

console.log(`Found ${filesToProcess.length} EJS files to process`);

// Process each file
filesToProcess.forEach(filePath => {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;

  // Replace static text with translation functions
  commonPhrases.forEach(({ text, key }) => {
    // Match the text in various HTML contexts, being careful not to match partial words
    // This regex looks for the text surrounded by HTML tags or quotes
    const regex = new RegExp(`(>|"|')\\s*${text}\\s*("|'|<)`, 'g');
    
    if (regex.test(content)) {
      // Replace with t() function, preserving surrounding whitespace
      content = content.replace(regex, (match, prefix, suffix) => {
        // Skip if it's already inside a t() function
        if (match.includes('t(\'') || match.includes('t("')) {
          return match;
        }
        return `${prefix} <%= t('${key}') %> ${suffix}`;
      });
      modified = true;
    }
  });

  // Also add data-translate attributes to static elements
  const buttonRegex = /<button[^>]*>(.*?)<\/button>/g;
  content = content.replace(buttonRegex, (match, innerText) => {
    const phrase = commonPhrases.find(p => innerText.trim() === p.text);
    if (phrase && !match.includes('data-translate') && !match.includes('t(\'')) {
      return match.replace(/<button/, `<button data-translate="${phrase.key}"`);
    }
    return match;
  });

  // Similar for spans, h1-h6, p tags
  const tagRegex = /<(span|h[1-6]|p|a|li|label|div)[^>]*>(.*?)<\/(span|h[1-6]|p|a|li|label|div)>/g;
  content = content.replace(tagRegex, (match, openTag, innerText, closeTag) => {
    const phrase = commonPhrases.find(p => innerText.trim() === p.text);
    if (phrase && !match.includes('data-translate') && !match.includes('t(\'')) {
      return match.replace(`<${openTag}`, `<${openTag} data-translate="${phrase.key}"`);
    }
    return match;
  });

  // Write back the updated content
  if (modified) {
    fs.writeFileSync(filePath, content);
    console.log(`Updated ${path.relative(viewsDir, filePath)}`);
  }
});

console.log('Finished processing all files'); 