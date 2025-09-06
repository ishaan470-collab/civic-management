const mongoose = require('mongoose');
const Station = require('../models/Station');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/kanpur_civic_portal', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB Connected for seeding'))
.catch(err => console.error('MongoDB Connection Error:', err));

// Police station data
const stationData = [
  {
    name: 'Kanpur Central Police Station',
    address: 'Mall Road, Kanpur - 208001',
    phone: '0512-2306600',
    email: 'kanpurcentral@police.gov.in',
    jurisdiction: 'Central Kanpur, Mall Road, Phool Bagh',
    officerInCharge: 'DCP Rajesh Sharma',
    location: {
      lat: 26.4599,
      lng: 80.3219
    },
    services: ['Emergency Response', 'Crime Reporting', 'Traffic Management'],
    operatingHours: '24 hours, all days'
  },
  {
    name: 'Civil Lines Police Station',
    address: 'Civil Lines, Kanpur - 208001',
    phone: '0512-2306700',
    email: 'civillines@police.gov.in',
    jurisdiction: 'Civil Lines, Mall Road, Swaroop Nagar',
    officerInCharge: 'DCP Anand Kumar',
    location: {
      lat: 26.4684,
      lng: 80.3529
    },
    services: ['Emergency Response', 'Crime Reporting', 'VIP Security'],
    operatingHours: '24 hours, all days'
  },
  {
    name: 'Swaroop Nagar Police Station',
    address: 'Swaroop Nagar, Kanpur - 208002',
    phone: '0512-2306800',
    email: 'swaroopnagar@police.gov.in',
    jurisdiction: 'Swaroop Nagar, Arya Nagar, Mall Road',
    officerInCharge: 'DCP Vikram Singh',
    location: {
      lat: 26.4842,
      lng: 80.3106
    },
    services: ['Emergency Response', 'Crime Reporting', 'Neighborhood Patrol'],
    operatingHours: '24 hours, all days'
  },
  {
    name: 'Kidwai Nagar Police Station',
    address: 'Kidwai Nagar, Kanpur - 208011',
    phone: '0512-2306900',
    email: 'kidwainagar@police.gov.in',
    jurisdiction: 'Kidwai Nagar, Juhi, Shyam Nagar',
    officerInCharge: 'DCP Amit Patel',
    location: {
      lat: 26.4489,
      lng: 80.3335
    },
    services: ['Emergency Response', 'Crime Reporting', 'Women Safety'],
    operatingHours: '24 hours, all days'
  },
  {
    name: 'Kakadeo Police Station',
    address: 'Kakadeo, Kanpur - 208005',
    phone: '0512-2307000',
    email: 'kakadeo@police.gov.in',
    jurisdiction: 'Kakadeo, Govind Nagar',
    officerInCharge: 'DCP Sameer Khan',
    location: {
      lat: 26.4839,
      lng: 80.3022
    },
    services: ['Emergency Response', 'Crime Reporting', 'Traffic Management'],
    operatingHours: '24 hours, all days'
  },
  {
    name: 'Kalyanpur Police Station',
    address: 'Kalyanpur, Kanpur - 208017',
    phone: '0512-2307100',
    email: 'kalyanpur@police.gov.in',
    jurisdiction: 'Kalyanpur, IIT Kanpur area',
    officerInCharge: 'DCP Priya Sharma',
    location: {
      lat: 26.5045,
      lng: 80.2733
    },
    services: ['Emergency Response', 'Crime Reporting', 'Student Safety'],
    operatingHours: '24 hours, all days'
  },
  {
    name: 'Barra Police Station',
    address: 'Barra, Kanpur - 208027',
    phone: '0512-2307200',
    email: 'barra@police.gov.in',
    jurisdiction: 'Barra, Chakeri',
    officerInCharge: 'DCP Rahul Verma',
    location: {
      lat: 26.4144,
      lng: 80.2895
    },
    services: ['Emergency Response', 'Crime Reporting', 'Community Policing'],
    operatingHours: '24 hours, all days'
  },
  {
    name: 'Chakeri Police Station',
    address: 'Chakeri, Kanpur - 208008',
    phone: '0512-2307300',
    email: 'chakeri@police.gov.in',
    jurisdiction: 'Chakeri, Kanpur Airport area',
    officerInCharge: 'DCP Neeraj Tiwari',
    location: {
      lat: 26.4343,
      lng: 80.3951
    },
    services: ['Emergency Response', 'Crime Reporting', 'Airport Security'],
    operatingHours: '24 hours, all days'
  }
];

// Seed function
const seedStations = async () => {
  try {
    // Delete existing data
    await Station.deleteMany({});
    console.log('Previous police station data deleted');
    
    // Insert new data
    const stations = await Station.insertMany(stationData);
    console.log(`${stations.length} police stations added to database`);
    
    // Close connection
    mongoose.connection.close();
    console.log('Database connection closed');
  } catch (error) {
    console.error('Error seeding police station data:', error);
    mongoose.connection.close();
  }
};

// Run the seed function
seedStations(); 