/**
 * Kanpur Civic Management Portal
 * Main JavaScript File
 */

document.addEventListener('DOMContentLoaded', function() {
  // Check if Bootstrap is loaded
  console.log('Bootstrap available:', typeof bootstrap !== 'undefined');
  
  // Initialize Bootstrap tooltips
  var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
  var tooltipList = tooltipTriggerList.map(function(tooltipTriggerEl) {
    return new bootstrap.Tooltip(tooltipTriggerEl);
  });

  // Initialize Bootstrap popovers
  var popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
  var popoverList = popoverTriggerList.map(function(popoverTriggerEl) {
    return new bootstrap.Popover(popoverTriggerEl);
  });

  // Initialize Bootstrap dropdowns manually
  var dropdownElementList = [].slice.call(document.querySelectorAll('.dropdown-toggle'));
  var dropdownList = dropdownElementList.map(function(dropdownToggleEl) {
    return new bootstrap.Dropdown(dropdownToggleEl);
  });

  // Auto-dismiss alerts after 5 seconds
  setTimeout(function() {
    var alerts = document.querySelectorAll('.alert');
    alerts.forEach(function(alert) {
      var bsAlert = new bootstrap.Alert(alert);
      bsAlert.close();
    });
  }, 5000);

  // Ultra-simple language switcher implementation
  console.log('Setting up ultra-simple language switcher');
  
  // Direct, simple approach
  document.querySelectorAll('.dropdown-item[data-lang]').forEach(function(link) {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      
      const lang = this.getAttribute('data-lang');
      console.log('Language clicked:', lang);
      
      // Set language in localStorage
      localStorage.setItem('preferredLanguage', lang);
      
      // Update button text based on which language was selected
      if (lang === 'hi') {
        document.getElementById('languageDropdown').innerHTML = '<i class="fas fa-language"></i> हिंदी';
      } else if (lang === 'bn') {
        document.getElementById('languageDropdown').innerHTML = '<i class="fas fa-language"></i> বাংলা';
      } else {
        document.getElementById('languageDropdown').innerHTML = '<i class="fas fa-language"></i> English';
      }
      
      // Force reload the page
      window.location.reload();
    });
  });
  
  // Initialize button text based on localStorage
  const savedLanguage = localStorage.getItem('preferredLanguage');
  if (savedLanguage) {
    if (savedLanguage === 'hi') {
      document.getElementById('languageDropdown').innerHTML = '<i class="fas fa-language"></i> हिंदी';
    } else if (savedLanguage === 'bn') {
      document.getElementById('languageDropdown').innerHTML = '<i class="fas fa-language"></i> বাংলা';
    } else {
      document.getElementById('languageDropdown').innerHTML = '<i class="fas fa-language"></i> English';
    }
  }

  // File input display for image uploads
  var fileInputs = document.querySelectorAll('input[type="file"]');
  fileInputs.forEach(function(input) {
    input.addEventListener('change', function() {
      var label = input.nextElementSibling;
      if (label && label.classList.contains('form-file-label')) {
        if (input.files.length > 0) {
          if (input.files.length === 1) {
            label.textContent = input.files[0].name;
          } else {
            label.textContent = input.files.length + ' files selected';
          }
        } else {
          label.textContent = 'Choose file...';
        }
      }
    });
  });

  // Map filter buttons
  var mapFilterButtons = document.querySelectorAll('[data-filter]');
  mapFilterButtons.forEach(function(button) {
    button.addEventListener('click', function() {
      // Remove active class from all buttons
      mapFilterButtons.forEach(function(btn) {
        btn.classList.remove('btn-primary', 'btn-danger', 'btn-success', 'btn-warning', 'btn-info', 'btn-secondary');
        btn.classList.add('btn-outline-primary', 'btn-outline-danger', 'btn-outline-success', 'btn-outline-warning', 'btn-outline-info', 'btn-outline-secondary');
      });

      // Add active class to clicked button
      var filter = this.getAttribute('data-filter');
      this.classList.remove('btn-outline-primary', 'btn-outline-danger', 'btn-outline-success', 'btn-outline-warning', 'btn-outline-info', 'btn-outline-secondary');
      
      switch(filter) {
        case 'hospitals':
          this.classList.add('btn-danger');
          break;
        case 'police':
          this.classList.add('btn-success');
          break;
        case 'complaints':
          this.classList.add('btn-warning');
          break;
        case 'emergency':
          this.classList.add('btn-info');
          break;
        case 'wards':
          this.classList.add('btn-secondary');
          break;
        default:
          this.classList.add('btn-primary');
      }

      // Filter map markers - in a real app, this would be implemented
      console.log('Filtering map by:', filter);
    });
  });

  // Map search functionality
  var mapSearchBtn = document.getElementById('searchMapBtn');
  if (mapSearchBtn) {
    mapSearchBtn.addEventListener('click', function() {
      var searchInput = document.getElementById('mapSearch');
      if (searchInput) {
        var searchTerm = searchInput.value.trim();
        if (searchTerm) {
          // In a real app, this would perform geocoding or search for the location
          console.log('Searching map for:', searchTerm);
        }
      }
    });
  }

  // Handle form validation
  var forms = document.querySelectorAll('.needs-validation');
  Array.prototype.slice.call(forms).forEach(function(form) {
    form.addEventListener('submit', function(event) {
      if (!form.checkValidity()) {
        event.preventDefault();
        event.stopPropagation();
      }
      form.classList.add('was-validated');
    }, false);
  });

  // Add dynamic witness fields in FIR form
  var addWitnessBtn = document.getElementById('addWitnessBtn');
  if (addWitnessBtn) {
    addWitnessBtn.addEventListener('click', function() {
      var witnessContainer = document.getElementById('witnessContainer');
      if (witnessContainer) {
        var witnessCount = witnessContainer.querySelectorAll('.witness-group').length;
        var newWitnessHTML = `
          <div class="witness-group mb-3 border p-3 rounded">
            <div class="d-flex justify-content-between mb-2">
              <h5>Witness #${witnessCount + 1}</h5>
              <button type="button" class="btn btn-sm btn-outline-danger remove-witness">
                <i class="fas fa-times"></i>
              </button>
            </div>
            <div class="mb-3">
              <label for="witnessName${witnessCount}" class="form-label">Name</label>
              <input type="text" class="form-control" id="witnessName${witnessCount}" name="witnessName[]">
            </div>
            <div class="mb-3">
              <label for="witnessPhone${witnessCount}" class="form-label">Phone</label>
              <input type="text" class="form-control" id="witnessPhone${witnessCount}" name="witnessPhone[]">
            </div>
            <div class="mb-3">
              <label for="witnessStatement${witnessCount}" class="form-label">Statement</label>
              <textarea class="form-control" id="witnessStatement${witnessCount}" name="witnessStatement[]" rows="2"></textarea>
            </div>
          </div>
        `;
        
        // Insert new witness HTML
        witnessContainer.insertAdjacentHTML('beforeend', newWitnessHTML);
        
        // Add event listeners to remove buttons
        var removeButtons = witnessContainer.querySelectorAll('.remove-witness');
        removeButtons.forEach(function(button) {
          button.addEventListener('click', function() {
            this.closest('.witness-group').remove();
            // Renumber witnesses
            var witnesses = witnessContainer.querySelectorAll('.witness-group');
            witnesses.forEach(function(witness, index) {
              witness.querySelector('h5').textContent = `Witness #${index + 1}`;
            });
          });
        });
      }
    });
  }

  // Location picker in complaint forms
  var locationMap = document.getElementById('locationMap');
  if (locationMap) {
    // Initialize Leaflet map for location picking
    var map = L.map('locationMap').setView([26.4499, 80.3319], 12);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    
    var marker;
    
    // Add click event to map for picking location
    map.on('click', function(e) {
      // Remove existing marker
      if (marker) {
        map.removeLayer(marker);
      }
      
      // Add new marker
      marker = L.marker(e.latlng).addTo(map);
      
      // Update form fields with coordinates
      document.getElementById('lat').value = e.latlng.lat.toFixed(6);
      document.getElementById('lng').value = e.latlng.lng.toFixed(6);
    });
    
    // Handle address search
    var addressSearchBtn = document.getElementById('addressSearchBtn');
    if (addressSearchBtn) {
      addressSearchBtn.addEventListener('click', function() {
        var addressInput = document.getElementById('address');
        if (addressInput && addressInput.value.trim()) {
          // In a real app, this would use a geocoding service
          alert('This would geocode the address: ' + addressInput.value);
        }
      });
    }
  }

  // Statistics dashboard charts - initialized only if the elements exist
  if (document.getElementById('complaintsChart')) {
    var ctx = document.getElementById('complaintsChart').getContext('2d');
    var complaintsChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
        datasets: [{
          data: [30, 20, 45, 5],
          backgroundColor: ['#ffc107', '#0dcaf0', '#198754', '#dc3545']
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    });
  }

  if (document.getElementById('monthlyComplaintsChart')) {
    var ctx = document.getElementById('monthlyComplaintsChart').getContext('2d');
    var monthlyChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [{
          label: 'Complaints',
          data: [65, 59, 80, 81, 56, 55, 40, 35, 50, 58, 62, 75],
          borderColor: '#0d6efd',
          tension: 0.1
        }]
      },
      options: {
        responsive: true
      }
    });
  }

  // Password strength meter
  var passwordInput = document.getElementById('password');
  if (passwordInput) {
    passwordInput.addEventListener('input', function() {
      var meter = document.getElementById('passwordStrength');
      if (meter) {
        var val = passwordInput.value;
        var strength = 0;
        
        if (val.match(/[a-z]+/)) {
          strength += 1;
        }
        if (val.match(/[A-Z]+/)) {
          strength += 1;
        }
        if (val.match(/[0-9]+/)) {
          strength += 1;
        }
        if (val.match(/[^a-zA-Z0-9]+/)) {
          strength += 1;
        }
        
        if (val.length < 6) {
          meter.className = 'progress-bar bg-danger';
          meter.style.width = '25%';
          meter.textContent = 'Weak';
        } else if (strength < 3) {
          meter.className = 'progress-bar bg-warning';
          meter.style.width = '50%';
          meter.textContent = 'Medium';
        } else if (strength === 3) {
          meter.className = 'progress-bar bg-info';
          meter.style.width = '75%';
          meter.textContent = 'Strong';
        } else {
          meter.className = 'progress-bar bg-success';
          meter.style.width = '100%';
          meter.textContent = 'Very Strong';
        }
      }
    });
  }

  // Form reset confirmation
  var resetButtons = document.querySelectorAll('button[type="reset"]');
  resetButtons.forEach(function(button) {
    button.addEventListener('click', function(e) {
      if (!confirm('Are you sure you want to reset this form?')) {
        e.preventDefault();
      }
    });
  });

  // Back to top button
  var backToTopBtn = document.getElementById('backToTop');
  if (backToTopBtn) {
    window.addEventListener('scroll', function() {
      if (window.pageYOffset > 300) {
        backToTopBtn.style.display = 'block';
      } else {
        backToTopBtn.style.display = 'none';
      }
    });
    
    backToTopBtn.addEventListener('click', function() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Dynamic language switching without page reload
  setupLanguageSwitcher();
  
  // Initialize form validations
  setupFormValidations();
});

// Setup instant language switching
function setupLanguageSwitcher() {
  // Get language links in dropdown
  const langLinks = document.querySelectorAll('.dropdown-item[onclick*="submitLangForm"]');
  
  // Add click handler for each language link
  langLinks.forEach(link => {
    const originalOnClick = link.getAttribute('onclick');
    const langMatch = originalOnClick.match(/submitLangForm\('([^']+)'\)/);
    
    if (langMatch && langMatch[1]) {
      const lang = langMatch[1];
      
      // Override click behavior for instant language switching
      link.onclick = function(e) {
        e.preventDefault();
        
        // Set cookie
        document.cookie = `lang=${lang}; path=/; max-age=${30*24*60*60}`;
        
        // Update dropdown text
        const langDropdown = document.getElementById('simpleLangDropdown');
        if (langDropdown) {
          if (lang === 'hi') {
            langDropdown.innerHTML = '<i class="fas fa-language"></i> हिंदी';
          } else if (lang === 'bn') {
            langDropdown.innerHTML = '<i class="fas fa-language"></i> বাংলা';
          } else {
            langDropdown.innerHTML = '<i class="fas fa-language"></i> English';
          }
        }
        
        // Try to reload translations
        if (typeof loadTranslations === 'function') {
          loadTranslations().then(() => {
            // Apply translations to all elements with data-translate attribute
            const elements = document.querySelectorAll('[data-translate]');
            elements.forEach(el => {
              const key = el.getAttribute('data-translate');
              if (typeof t === 'function') {
                const translation = t(key);
                if (translation !== key) {
                  el.textContent = translation;
                }
              }
            });
            
            // For more complex translatable content, reload the page
            setTimeout(() => {
              window.location.reload();
            }, 500);
          });
        } else {
          // If translation helper not available, just reload the page
          window.location.reload();
        }
        
        return false;
      };
    }
  });
}

// Setup form validations
function setupFormValidations() {
  // Example validation code - modify as needed
  const forms = document.querySelectorAll('.needs-validation');
  Array.prototype.slice.call(forms).forEach(function(form) {
    form.addEventListener('submit', function(event) {
      if (!form.checkValidity()) {
        event.preventDefault();
        event.stopPropagation();
      }
      form.classList.add('was-validated');
    }, false);
  });
} 