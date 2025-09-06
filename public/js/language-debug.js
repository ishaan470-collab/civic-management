// Language selector debug script
console.log('Language debug script loaded!');

document.addEventListener('DOMContentLoaded', function() {
  // Log current language from localStorage
  const currentLang = localStorage.getItem('preferredLanguage');
  console.log('Current language from localStorage:', currentLang);
  
  // Find language button
  const langBtn = document.getElementById('languageDropdown');
  console.log('Language button found:', !!langBtn);
  
  if (langBtn) {
    console.log('Language button HTML:', langBtn.innerHTML);
  }
  
  // Find language links
  const langLinks = document.querySelectorAll('.dropdown-item[data-lang]');
  console.log('Language links found:', langLinks.length);
  
  // Add direct click handlers to each language link
  langLinks.forEach(function(link) {
    const lang = link.getAttribute('data-lang');
    console.log('Setting up direct handler for:', lang);
    
    // Make links more visible - debugging only
    link.style.border = '2px solid red';
    link.style.padding = '10px';
    link.style.margin = '5px';
    
    // Direct handler
    link.onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      console.log(`${lang} link clicked directly!`);
      
      // Set language directly
      localStorage.setItem('preferredLanguage', lang);
      console.log('Language set to:', lang);
      
      // Update button immediately
      if (langBtn) {
        if (lang === 'hi') {
          langBtn.innerHTML = '<i class="fas fa-language"></i> हिंदी';
        } else if (lang === 'bn') {
          langBtn.innerHTML = '<i class="fas fa-language"></i> বাংলা';
        } else {
          langBtn.innerHTML = '<i class="fas fa-language"></i> English';
        }
      }
      
      // Force reload after a short delay
      setTimeout(function() {
        console.log('Reloading page...');
        window.location.reload();
      }, 500);
      
      return false;
    };
  });
}); 