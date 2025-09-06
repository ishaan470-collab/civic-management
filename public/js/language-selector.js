/**
 * Language Selector - Simple Implementation
 */

// Self-executing function to keep variables private
(function() {
  // Run when DOM is fully loaded
  document.addEventListener('DOMContentLoaded', function() {
    console.log('Language selector script loaded');
    
    // Get language dropdown button
    const languageButton = document.getElementById('languageDropdown');
    if (!languageButton) {
      console.error('Language dropdown button not found!');
      return;
    }
    
    // Get language selection links
    const englishLink = document.querySelector('a[data-lang="en"]');
    const hindiLink = document.querySelector('a[data-lang="hi"]');
    const bengaliLink = document.querySelector('a[data-lang="bn"]');
    
    if (!englishLink || !hindiLink || !bengaliLink) {
      console.error('One or more language links not found!');
      return;
    }
    
    // Set click handlers for each language
    englishLink.onclick = function(e) {
      e.preventDefault();
      setLanguage('en');
      return false;
    };
    
    hindiLink.onclick = function(e) {
      e.preventDefault();
      setLanguage('hi');
      return false;
    };
    
    bengaliLink.onclick = function(e) {
      e.preventDefault();
      setLanguage('bn');
      return false;
    };
    
    // Initialize language from localStorage
    const savedLanguage = localStorage.getItem('preferredLanguage');
    if (savedLanguage) {
      updateLanguageDisplay(savedLanguage);
    }
    
    // Helper function to set language
    function setLanguage(lang) {
      console.log('Setting language to:', lang);
      localStorage.setItem('preferredLanguage', lang);
      updateLanguageDisplay(lang);
      setTimeout(function() {
        window.location.reload();
      }, 300);
    }
    
    // Helper function to update language display
    function updateLanguageDisplay(lang) {
      switch(lang) {
        case 'hi':
          languageButton.innerHTML = '<i class="fas fa-language"></i> हिंदी';
          break;
        case 'bn':
          languageButton.innerHTML = '<i class="fas fa-language"></i> বাংলা';
          break;
        case 'en':
        default:
          languageButton.innerHTML = '<i class="fas fa-language"></i> English';
          break;
      }
    }
  });
})(); 