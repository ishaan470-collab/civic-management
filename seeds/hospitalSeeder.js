const mongoose = require('mongoose');
const Hospital = require('../models/Hospital');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kanpur_civic_portal', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected for seeding'))
.catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

// Sample hospital data
const hospitals = [
  {
    name: 'Kanpur Government Hospital',
    address: '123 Main Street, Kanpur, Uttar Pradesh',
    ward: 'Civil Lines',
    location: {
      lat: 26.4499,
      lng: 80.3319
    },
    phone: '0512-2222111',
    email: 'contact@kgh.gov.in',
    website: 'https://kgh.gov.in',
    type: 'Government',
    departments: [
      {
        name: 'General Medicine',
        doctors: [
          {
            name: 'Dr. Rajesh Kumar',
            specialization: 'General Physician',
            availability: [
              {
                day: 'Monday',
                startTime: '09:00',
                endTime: '14:00'
              },
              {
                day: 'Wednesday',
                startTime: '09:00',
                endTime: '14:00'
              },
              {
                day: 'Friday',
                startTime: '09:00',
                endTime: '14:00'
              }
            ]
          },
          {
            name: 'Dr. Sunita Sharma',
            specialization: 'General Physician',
            availability: [
              {
                day: 'Tuesday',
                startTime: '09:00',
                endTime: '14:00'
              },
              {
                day: 'Thursday',
                startTime: '09:00',
                endTime: '14:00'
              },
              {
                day: 'Saturday',
                startTime: '09:00',
                endTime: '13:00'
              }
            ]
          }
        ]
      },
      {
        name: 'Cardiology',
        doctors: [
          {
            name: 'Dr. Amit Verma',
            specialization: 'Cardiologist',
            availability: [
              {
                day: 'Monday',
                startTime: '10:00',
                endTime: '15:00'
              },
              {
                day: 'Thursday',
                startTime: '10:00',
                endTime: '15:00'
              }
            ]
          }
        ]
      },
      {
        name: 'Pediatrics',
        doctors: [
          {
            name: 'Dr. Meena Gupta',
            specialization: 'Pediatrician',
            availability: [
              {
                day: 'Monday',
                startTime: '09:00',
                endTime: '13:00'
              },
              {
                day: 'Wednesday',
                startTime: '09:00',
                endTime: '13:00'
              },
              {
                day: 'Friday',
                startTime: '09:00',
                endTime: '13:00'
              }
            ]
          }
        ]
      }
    ],
    facilities: [
      'Emergency Services',
      'ICU',
      'Pharmacy',
      'Laboratory',
      'X-Ray',
      'CT Scan'
    ],
    emergencyServices: true,
    ambulanceServices: true,
    bedCapacity: 200,
    currentOccupancy: 120,
    image: '/images/hospitals/hospital1.jpg'
  },
  {
    name: 'City Medical Center',
    address: '456 Civil Lines, Kanpur, Uttar Pradesh',
    ward: 'Arya Nagar',
    location: {
      lat: 26.4699,
      lng: 80.3519
    },
    phone: '0512-3333222',
    email: 'info@citymedical.com',
    website: 'https://citymedical.com',
    type: 'Private',
    departments: [
      {
        name: 'General Medicine',
        doctors: [
          {
            name: 'Dr. Rahul Singh',
            specialization: 'General Physician',
            availability: [
              {
                day: 'Monday',
                startTime: '09:00',
                endTime: '17:00'
              },
              {
                day: 'Tuesday',
                startTime: '09:00',
                endTime: '17:00'
              },
              {
                day: 'Wednesday',
                startTime: '09:00',
                endTime: '17:00'
              },
              {
                day: 'Thursday',
                startTime: '09:00',
                endTime: '17:00'
              },
              {
                day: 'Friday',
                startTime: '09:00',
                endTime: '17:00'
              },
              {
                day: 'Saturday',
                startTime: '09:00',
                endTime: '13:00'
              }
            ]
          }
        ]
      },
      {
        name: 'Orthopedics',
        doctors: [
          {
            name: 'Dr. Vikram Kapoor',
            specialization: 'Orthopedic Surgeon',
            availability: [
              {
                day: 'Monday',
                startTime: '10:00',
                endTime: '16:00'
              },
              {
                day: 'Wednesday',
                startTime: '10:00',
                endTime: '16:00'
              },
              {
                day: 'Friday',
                startTime: '10:00',
                endTime: '16:00'
              }
            ]
          }
        ]
      },
      {
        name: 'Gynecology',
        doctors: [
          {
            name: 'Dr. Priya Mishra',
            specialization: 'Gynecologist',
            availability: [
              {
                day: 'Tuesday',
                startTime: '09:00',
                endTime: '17:00'
              },
              {
                day: 'Thursday',
                startTime: '09:00',
                endTime: '17:00'
              },
              {
                day: 'Saturday',
                startTime: '09:00',
                endTime: '13:00'
              }
            ]
          }
        ]
      }
    ],
    facilities: [
      'Emergency Services',
      'ICU',
      'NICU',
      'Pharmacy',
      'Laboratory',
      'X-Ray',
      'MRI',
      'CT Scan',
      'Physiotherapy'
    ],
    emergencyServices: true,
    ambulanceServices: true,
    bedCapacity: 150,
    currentOccupancy: 90,
    image: '/images/hospitals/hospital2.jpg'
  },
  {
    name: 'Charitable Health Institute',
    address: '789 Gandhi Nagar, Kanpur, Uttar Pradesh',
    ward: 'Swaroop Nagar',
    location: {
      lat: 26.4399,
      lng: 80.3219
    },
    phone: '0512-4444333',
    email: 'help@charityhealth.org',
    website: 'https://charityhealth.org',
    type: 'Charitable',
    departments: [
      {
        name: 'General Medicine',
        doctors: [
          {
            name: 'Dr. Anil Gupta',
            specialization: 'General Physician',
            availability: [
              {
                day: 'Monday',
                startTime: '09:00',
                endTime: '16:00'
              },
              {
                day: 'Tuesday',
                startTime: '09:00',
                endTime: '16:00'
              },
              {
                day: 'Wednesday',
                startTime: '09:00',
                endTime: '16:00'
              },
              {
                day: 'Thursday',
                startTime: '09:00',
                endTime: '16:00'
              },
              {
                day: 'Friday',
                startTime: '09:00',
                endTime: '16:00'
              }
            ]
          }
        ]
      },
      {
        name: 'Pediatrics',
        doctors: [
          {
            name: 'Dr. Suman Khanna',
            specialization: 'Pediatrician',
            availability: [
              {
                day: 'Monday',
                startTime: '10:00',
                endTime: '14:00'
              },
              {
                day: 'Wednesday',
                startTime: '10:00',
                endTime: '14:00'
              },
              {
                day: 'Friday',
                startTime: '10:00',
                endTime: '14:00'
              }
            ]
          }
        ]
      },
      {
        name: 'Dermatology',
        doctors: [
          {
            name: 'Dr. Rekha Patel',
            specialization: 'Dermatologist',
            availability: [
              {
                day: 'Tuesday',
                startTime: '10:00',
                endTime: '14:00'
              },
              {
                day: 'Thursday',
                startTime: '10:00',
                endTime: '14:00'
              },
              {
                day: 'Saturday',
                startTime: '10:00',
                endTime: '13:00'
              }
            ]
          }
        ]
      }
    ],
    facilities: [
      'Pharmacy',
      'Laboratory',
      'X-Ray'
    ],
    emergencyServices: false,
    ambulanceServices: false,
    bedCapacity: 50,
    currentOccupancy: 25,
    image: '/images/hospitals/hospital3.jpg'
  }
];

// Function to seed data
const seedHospitals = async () => {
  try {
    // Clear existing data
    await Hospital.deleteMany({});
    console.log('Existing hospital data cleared');

    // Insert new data
    await Hospital.insertMany(hospitals);
    console.log('Hospital data seeded successfully');
    
    // Disconnect from MongoDB
    mongoose.disconnect();
    console.log('MongoDB disconnected');
  } catch (error) {
    console.error('Error seeding hospital data:', error);
    process.exit(1);
  }
};

// Run the seeding
seedHospitals(); 