/**
 * Translation Helper Script
 * Helps with client-side translations for dynamic content
 */

// Try to get language from localStorage, cookie, or default to English
function getCurrentLanguage() {
  // First check cookie
  const lang = getCookie('lang');
  if (lang && ['en', 'hi', 'bn'].includes(lang)) {
    return lang;
  }
  
  // Default to English
  return 'en';
}

// Helper function to get cookie
function getCookie(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
  return null;
}

// Will hold our translations once loaded
let translations = null;

// Load translations for current language
async function loadTranslations() {
  const lang = getCurrentLanguage();
  try {
    // Fetch translations from server (this path needs to be set up on server)
    const response = await fetch(`/locales/${lang}/translation.json`);
    if (response.ok) {
      translations = await response.json();
      console.log(`Translations loaded for ${lang}`);
    } else {
      console.error(`Failed to load translations for ${lang}`);
    }
  } catch (err) {
    console.error('Error loading translations:', err);
  }
}

// Translate text using dot notation keys
function t(key) {
  if (!translations) return key;
  
  // Split key by dots
  const keys = key.split('.');
  let value = translations;
  
  // Navigate through the object
  for (const k of keys) {
    if (!value[k]) return key;
    value = value[k];
  }
  
  return value;
}

// Initialize when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  loadTranslations();
  
  // Translate elements with data-translate attribute
  function translatePage() {
    if (!translations) return;
    
    const elements = document.querySelectorAll('[data-translate]');
    elements.forEach(el => {
      const key = el.getAttribute('data-translate');
      const translation = t(key);
      if (translation !== key) {
        el.textContent = translation;
      }
    });
  }
  
  // Try to translate after a short delay to ensure translations are loaded
  setTimeout(translatePage, 500);
}); 