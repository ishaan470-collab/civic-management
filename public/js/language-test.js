/**
 * Language Selector Test Script
 * This script checks if the language dropdown functionality is working
 */

document.addEventListener('DOMContentLoaded', function() {
  console.log('Language test script loaded');
  
  // Check if Bootstrap is loaded
  console.log('Bootstrap available:', typeof bootstrap !== 'undefined');
  
  // Find the language dropdown button
  var langBtn = document.getElementById('languageDropdown');
  console.log('Language button found:', langBtn ? 'Yes' : 'No');
  
  if (langBtn) {
    console.log('Language button attributes:', {
      id: langBtn.id,
      'data-bs-toggle': langBtn.getAttribute('data-bs-toggle'),
      'aria-expanded': langBtn.getAttribute('aria-expanded')
    });
    
    // Check if Bootstrap can create a dropdown from this button
    try {
      var dropdown = new bootstrap.Dropdown(langBtn);
      console.log('Dropdown successfully created from button');
      
      // Try to show the dropdown programmatically
      dropdown.show();
      console.log('Dropdown shown programmatically');
      
      // Hide after 3 seconds
      setTimeout(function() {
        dropdown.hide();
        console.log('Dropdown hidden programmatically');
      }, 3000);
    } catch (error) {
      console.error('Error creating dropdown:', error);
    }
  }
  
  // Find all language links
  var langLinks = document.querySelectorAll('[data-lang]');
  console.log('Language links found:', langLinks.length);
  
  langLinks.forEach(function(link) {
    console.log('Language link:', link.getAttribute('data-lang'));
    
    // Add a special highlight class to make them visible
    link.classList.add('language-link-debug');
    
    // Add a test click handler that logs
    link.addEventListener('click', function(e) {
      console.log('Link clicked:', this.getAttribute('data-lang'));
      // Don't prevent default to see if original handler works
    });
  });
  
  // Check if localStorage works
  try {
    localStorage.setItem('languageTest', 'test');
    console.log('localStorage test:', localStorage.getItem('languageTest'));
    localStorage.removeItem('languageTest');
    console.log('localStorage works correctly');
  } catch (error) {
    console.error('localStorage error:', error);
  }
  
  // Add a style to highlight language links for debugging
  var style = document.createElement('style');
  style.textContent = `
    .language-link-debug {
      border: 2px solid red !important;
      position: relative;
    }
    .language-link-debug:after {
      content: attr(data-lang);
      position: absolute;
      top: -10px;
      right: -10px;
      background: red;
      color: white;
      padding: 2px 5px;
      border-radius: 3px;
      font-size: 10px;
    }
  `;
  document.head.appendChild(style);
}); 