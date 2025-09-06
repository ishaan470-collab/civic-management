const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Hospital model
const Hospital = require('../models/Hospital');

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/kanpur_civic_portal', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected for seeding hospitals'))
.catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

// Sample hospital data
const hospitals = [
  {
    name: 'Kanpur City Hospital',
    address: '123 Main Road, Civil Lines, Kanpur',
    ward: 'Civil Lines',
    phone: '0512-2223333',
    email: 'info@kanpurcityhospital.org',
    website: 'www.kanpurcityhospital.org',
    type: 'Government',
    location: {
      lat: 26.4499,
      lng: 80.3319
    },
    departments: [
      { 
        name: 'Cardiology',
        doctors: [
          {
            name: 'Dr. Sharma',
            specialization: 'Cardiology',
            availability: [
              { day: 'Monday', startTime: '09:00 AM', endTime: '01:00 PM' },
              { day: 'Wednesday', startTime: '09:00 AM', endTime: '01:00 PM' }
            ]
          }
        ]
      },
      { 
        name: 'Orthopedics',
        doctors: [
          {
            name: 'Dr. Singh',
            specialization: 'Orthopedics',
            availability: [
              { day: 'Tuesday', startTime: '09:00 AM', endTime: '01:00 PM' },
              { day: 'Thursday', startTime: '09:00 AM', endTime: '01:00 PM' }
            ]
          }
        ]
      }
    ],
    facilities: ['ICU', 'Emergency', 'Blood Bank', 'Pharmacy'],
    emergencyServices: true,
    ambulanceServices: true,
    bedCapacity: 500,
    currentOccupancy: 350,
    image: '/images/hospitals/kanpur-city-hospital.jpg'
  },
  {
    name: 'Lala Lajpat Rai Hospital',
    address: '456 Hospital Road, Swaroop Nagar, Kanpur',
    ward: 'Swaroop Nagar',
    phone: '0512-2224444',
    email: 'contact@llrhospital.org',
    website: 'www.llrhospital.org',
    type: 'Government',
    location: {
      lat: 26.4689,
      lng: 80.3211
    },
    departments: [
      { 
        name: 'General Medicine',
        doctors: [
          {
            name: 'Dr. Gupta',
            specialization: 'General Medicine',
            availability: [
              { day: 'Monday', startTime: '09:00 AM', endTime: '01:00 PM' },
              { day: 'Wednesday', startTime: '09:00 AM', endTime: '01:00 PM' }
            ]
          }
        ]
      },
      { 
        name: 'Gynecology',
        doctors: [
          {
            name: 'Dr. Patel',
            specialization: 'Gynecology',
            availability: [
              { day: 'Tuesday', startTime: '09:00 AM', endTime: '01:00 PM' },
              { day: 'Thursday', startTime: '09:00 AM', endTime: '01:00 PM' }
            ]
          }
        ]
      }
    ],
    facilities: ['ICU', 'Emergency', 'Blood Bank', 'Pharmacy'],
    emergencyServices: true,
    ambulanceServices: true,
    bedCapacity: 600,
    currentOccupancy: 400,
    image: '/images/hospitals/lala-lajpat-rai-hospital.jpg'
  },
  {
    name: 'Regency Hospital',
    address: '789 Hospital Lane, Govind Nagar, Kanpur',
    ward: 'Govind Nagar',
    phone: '0512-2225555',
    email: 'info@regencyhospital.com',
    website: 'www.regencyhospital.com',
    type: 'Private',
    location: {
      lat: 26.4499,
      lng: 80.2811
    },
    departments: [
      { 
        name: 'Cardiology',
        doctors: [
          {
            name: 'Dr. Reddy',
            specialization: 'Cardiology',
            availability: [
              { day: 'Monday', startTime: '09:00 AM', endTime: '01:00 PM' },
              { day: 'Wednesday', startTime: '09:00 AM', endTime: '01:00 PM' }
            ]
          }
        ]
      },
      { 
        name: 'Dermatology',
        doctors: [
          {
            name: 'Dr. Verma',
            specialization: 'Dermatology',
            availability: [
              { day: 'Tuesday', startTime: '09:00 AM', endTime: '01:00 PM' },
              { day: 'Thursday', startTime: '09:00 AM', endTime: '01:00 PM' }
            ]
          }
        ]
      }
    ],
    facilities: ['ICU', 'Emergency', 'Blood Bank', 'Pharmacy'],
    emergencyServices: true,
    ambulanceServices: true,
    bedCapacity: 300,
    currentOccupancy: 200,
    image: '/images/hospitals/regency-hospital.jpg'
  }
];

// Seed function
async function seedHospitals() {
  try {
    // First, clear existing hospitals
    await Hospital.deleteMany({});
    console.log('Cleared existing hospitals');
    
    // Insert new hospitals
    for (const hospital of hospitals) {
      await Hospital.create(hospital);
      console.log(`Added hospital: ${hospital.name}`);
    }
    
    console.log('Hospital seeding completed successfully!');
    mongoose.connection.close();
  } catch (error) {
    console.error('Error seeding hospitals:', error);
    mongoose.connection.close();
  }
}

// Run the seeding function
seedHospitals(); 