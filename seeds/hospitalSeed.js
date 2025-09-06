const mongoose = require('mongoose');
const Hospital = require('../models/Hospital');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kanpur_civic_portal', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB Connected for seeding hospitals'))
.catch(err => console.error('MongoDB Connection Error:', err));

// Hospital data with comprehensive details
const hospitalData = [
  {
    name: 'Kanpur Medical College Hospital',
    address: 'GSVM Medical College Campus, Swaroop Nagar, Kanpur - 208002',
    phone: '0512-2535483',
    email: 'info@kmc.edu.in',
    website: 'https://gsvmmedicalcollege.com',
    type: 'Government',
    specialties: [
      'General Medicine', 'Cardiology', 'Neurology', 'Orthopedics', 
      'Pediatrics', 'Gynecology', 'Dermatology', 'ENT', 'Ophthalmology',
      'Psychiatry', 'Urology', 'Nephrology', 'Gastroenterology'
    ],
    facilities: [
      'Emergency Services', 'ICU', 'Blood Bank', 'Pharmacy', 
      'Diagnostic Labs', 'MRI', 'CT Scan', 'Dialysis', 'Oxygen Support'
    ],
    bedCount: 1200,
    doctors: 320,
    ambulanceNumber: '0512-2535490',
    operatingHours: '24x7',
    description: 'GSVM Medical College Hospital is one of the oldest and largest government medical facilities in Uttar Pradesh, offering comprehensive healthcare services and medical education.',
    location: {
      lat: 26.4842,
      lng: 80.3106
    }
  },
  {
    name: 'Lala Lajpat Rai Hospital (LLR)',
    address: 'Moti Nagar, Kanpur - 208005',
    phone: '0512-2556444',
    email: 'llrhospital@up.gov.in',
    website: 'https://llrhospital.gov.in',
    type: 'Government',
    specialties: [
      'General Medicine', 'Cardiology', 'Pulmonology', 'Orthopedics', 
      'Pediatrics', 'Gynecology', 'Trauma Care', 'Emergency Medicine'
    ],
    facilities: [
      'Emergency Services', 'ICU', 'Blood Bank', 'Pharmacy', 
      'Dialysis Center', 'Oxygen Plant', 'CT Scan', 'X-Ray'
    ],
    bedCount: 850,
    doctors: 180,
    ambulanceNumber: '0512-2556450',
    operatingHours: '24x7',
    description: 'Lala Lajpat Rai Hospital is a major government hospital affiliated with GSVM Medical College, providing critical care services and specializing in trauma and emergency medicine.',
    location: {
      lat: 26.4799,
      lng: 80.3230
    }
  },
  {
    name: 'Regency Hospital',
    address: 'A-2, Sarvodaya Nagar, Kanpur - 208005',
    phone: '0512-3056333',
    email: 'info@regencyhealthcare.in',
    website: 'https://www.regencyhealthcare.in',
    type: 'Private',
    specialties: [
      'General Medicine', 'Cardiology', 'Neurology', 'Orthopedics', 
      'Pediatrics', 'Gynecology', 'Gastroenterology', 'Oncology', 
      'Endocrinology', 'Urology', 'Nephrology', 'Plastic Surgery'
    ],
    facilities: [
      'Emergency Services', 'ICU', 'NICU', 'PICU', 'Cath Lab', 'MRI', 
      'CT Scan', 'Blood Bank', 'Pharmacy', 'Modular OT', 'Dialysis Center'
    ],
    bedCount: 325,
    doctors: 120,
    ambulanceNumber: '0512-3056334',
    operatingHours: '24x7',
    description: 'Regency Hospital is a leading private multi-specialty hospital in Kanpur, equipped with state-of-the-art technology and experienced medical professionals.',
    location: {
      lat: 26.4864,
      lng: 80.3199
    }
  },
  {
    name: 'Kanpur Heart Centre',
    address: '113/243, Swaroop Nagar, Kanpur - 208002',
    phone: '0512-2551101',
    email: 'info@kanpurheartcentre.com',
    website: 'https://www.kanpurheartcentre.com',
    type: 'Private',
    specialties: [
      'Cardiology', 'Cardiothoracic Surgery', 'Vascular Surgery', 
      'Cardiac Rehabilitation', 'Interventional Cardiology'
    ],
    facilities: [
      'Emergency Services', 'Cardiac ICU', 'Cath Lab', 'ECG', 
      'Echocardiography', 'Stress Test', 'Holter Monitoring', 'Pacemaker Implantation'
    ],
    bedCount: 80,
    doctors: 18,
    ambulanceNumber: '0512-2551105',
    operatingHours: '24x7',
    description: 'Kanpur Heart Centre is a specialized cardiac care hospital providing comprehensive treatment for all types of heart diseases and cardiac emergencies.',
    location: {
      lat: 26.4850,
      lng: 80.3135
    }
  },
  {
    name: 'Rama Medical College Hospital',
    address: 'Mandhana, Kanpur - 209217',
    phone: '0512-2780882',
    email: 'info@ramamedicalcollege.org',
    website: 'https://www.ramamedicalcollege.org',
    type: 'Private',
    specialties: [
      'General Medicine', 'Cardiology', 'Neurology', 'Orthopedics', 
      'Pediatrics', 'Gynecology', 'Dermatology', 'ENT', 'Ophthalmology'
    ],
    facilities: [
      'Emergency Services', 'ICU', 'Blood Bank', 'Pharmacy', 
      'Diagnostic Labs', 'MRI', 'CT Scan', 'Ambulance Services'
    ],
    bedCount: 450,
    doctors: 95,
    ambulanceNumber: '0512-2780890',
    operatingHours: '24x7',
    description: 'Rama Medical College Hospital is an advanced healthcare facility offering medical education and comprehensive patient care services.',
    location: {
      lat: 26.3921,
      lng: 80.2369
    }
  },
  {
    name: 'Ursula Horsman Memorial Hospital',
    address: 'Cantonment, Kanpur - 208004',
    phone: '0512-2306124',
    email: 'ursulahosp@gmail.com',
    website: 'https://www.ursulahospital.org',
    type: 'Government',
    specialties: [
      'General Medicine', 'Obstetrics', 'Gynecology', 'Pediatrics', 
      'Neonatology', 'Family Planning'
    ],
    facilities: [
      'Emergency Services', 'Labor Room', 'NICU', 'Blood Bank', 
      'Pharmacy', 'Vaccination Center', 'Ultrasound'
    ],
    bedCount: 200,
    doctors: 45,
    ambulanceNumber: '0512-2306130',
    operatingHours: '24x7',
    description: 'Ursula Horsman Memorial Hospital is a specialized women and children hospital run by the government, focusing on maternal and child healthcare.',
    location: {
      lat: 26.4657,
      lng: 80.3413
    }
  },
  {
    name: 'Kanpur Cancer Institute',
    address: 'Chandra Shekhar Azad Nagar, Kanpur - 208002',
    phone: '0512-2544010',
    email: 'info@kanpurcancerinstitute.org',
    website: 'https://www.kanpurcancerinstitute.org',
    type: 'Specialized',
    specialties: [
      'Medical Oncology', 'Surgical Oncology', 'Radiation Oncology', 
      'Hematology', 'Pain Management', 'Palliative Care'
    ],
    facilities: [
      'Chemotherapy', 'Radiotherapy', 'Linear Accelerator', 'PET-CT Scan', 
      'Oncology Pharmacy', 'Bone Marrow Transplant', 'Cancer Screening Center'
    ],
    bedCount: 150,
    doctors: 35,
    ambulanceNumber: '0512-2544020',
    operatingHours: '8:00 AM - 8:00 PM',
    description: 'Kanpur Cancer Institute is a specialized center for cancer diagnosis, treatment, and research, offering comprehensive oncology services.',
    location: {
      lat: 26.4732,
      lng: 80.3255
    }
  },
  {
    name: 'Hallet Hospital',
    address: 'Civil Lines, Kanpur - 208001',
    phone: '0512-2311538',
    email: 'hallethospital@uphealth.gov.in',
    website: 'https://hallethospital.in',
    type: 'Government',
    specialties: [
      'General Medicine', 'Emergency Medicine', 'General Surgery', 
      'Orthopedics', 'Pediatrics'
    ],
    facilities: [
      'Emergency Services', 'OPD', 'Wards', 'Pharmacy', 
      'Basic Diagnostic Services', 'Ambulance Services'
    ],
    bedCount: 300,
    doctors: 60,
    ambulanceNumber: '0512-2311540',
    operatingHours: '24x7',
    description: 'Hallet Hospital is one of the oldest hospitals in Kanpur, providing basic healthcare services to the general public.',
    location: {
      lat: 26.4708,
      lng: 80.3332
    }
  },
  {
    name: 'Kanpur Neurological Centre',
    address: '7/204, Swaroop Nagar, Kanpur - 208002',
    phone: '0512-2543535',
    email: 'info@kanpurneuro.com',
    website: 'https://www.kanpurneuro.com',
    type: 'Private',
    specialties: [
      'Neurology', 'Neurosurgery', 'Neuro-radiology', 'Neuro-rehabilitation', 
      'Spine Surgery', 'Stroke Management'
    ],
    facilities: [
      'Neuro ICU', 'EEG', 'EMG', 'NCV', 'MRI', 
      'CT Scan', 'Neuropsychology Services'
    ],
    bedCount: 60,
    doctors: 15,
    ambulanceNumber: '0512-2543540',
    operatingHours: '24x7',
    description: 'Kanpur Neurological Centre is a specialized hospital for neurological disorders, offering advanced diagnostics and treatment for brain and spine conditions.',
    location: {
      lat: 26.4823,
      lng: 80.3169
    }
  },
  {
    name: 'Mother and Child Hospital',
    address: 'Kidwai Nagar, Kanpur - 208011',
    phone: '0512-2612345',
    email: 'info@motherchildhospital.com',
    website: 'https://www.motherchildhospital.com',
    type: 'Private',
    specialties: [
      'Obstetrics', 'Gynecology', 'Pediatrics', 'Neonatology', 
      'Infertility Treatment', 'Child Development'
    ],
    facilities: [
      'NICU', 'Labor Rooms', 'Operation Theaters', 'Ultrasound', 
      'Immunization Center', 'Fetal Medicine Unit', 'Lactation Support'
    ],
    bedCount: 100,
    doctors: 25,
    ambulanceNumber: '0512-2612350',
    operatingHours: '24x7',
    description: 'Mother and Child Hospital is a specialized facility focusing on women and child health, providing comprehensive maternal and pediatric care.',
    location: {
      lat: 26.4489,
      lng: 80.3335
    }
  }
];

// Seed function
const seedHospitals = async () => {
  try {
    // Delete existing data
    await Hospital.deleteMany({});
    console.log('Previous hospital data deleted');
    
    // Insert new data
    const hospitals = await Hospital.insertMany(hospitalData);
    console.log(`${hospitals.length} hospitals added to database`);
    
    // Close connection
    mongoose.connection.close();
    console.log('Database connection closed');
  } catch (error) {
    console.error('Error seeding hospital data:', error);
    mongoose.connection.close();
  }
};

// Run the seed function
seedHospitals(); 